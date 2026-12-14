import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { promotionPrice, type ProductPromotion } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';

/**
 * How long the storefront reuses the live-promotion snapshot. Admin edits on
 * this instance invalidate it at once; other instances catch up within this
 * window. Checkout never uses the snapshot (see `resolveFresh`).
 */
export const PROMOTION_CACHE_TTL_MS = 30_000;

const itemSelect = {
  courseId: true,
  mockTestId: true,
  flashcardId: true,
  promotion: {
    select: {
      id: true,
      name: true,
      discountType: true,
      discountValue: true,
      startsAt: true,
      endsAt: true,
    },
  },
} satisfies Prisma.PromotionItemSelect;

type PromotionItemRow = Prisma.PromotionItemGetPayload<{
  select: typeof itemSelect;
}>;

/** A product's live promotion and what it saves on the list price. */
export type ResolvedPromotion = ProductPromotion & {
  /** List price minus `salePrice`, for the product's whole period. */
  discount: number;
};

export type PricedProduct = { id: string; price: number | null };

/** The public part of a resolved promotion, as storefront endpoints send it. */
export const toProductPromotion = (
  promo: ResolvedPromotion | undefined,
): ProductPromotion | null =>
  promo
    ? {
        id: promo.id,
        name: promo.name,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        endsAt: promo.endsAt,
        salePrice: promo.salePrice,
      }
    : null;

type EntriesByProduct = Map<string, PromotionItemRow[]>;

/** Active and not yet ended: live now, or starting later. */
const notEndedWhere = (now: Date): Prisma.PromotionWhereInput => ({
  isActive: true,
  OR: [{ endsAt: null }, { endsAt: { gt: now } }],
});

const productIdOf = (row: PromotionItemRow) =>
  row.courseId ?? row.mockTestId ?? row.flashcardId;

const groupByProduct = (rows: PromotionItemRow[]): EntriesByProduct => {
  const map: EntriesByProduct = new Map();
  for (const row of rows) {
    const id = productIdOf(row);
    if (!id) continue;
    const list = map.get(id);
    if (list) list.push(row);
    else map.set(id, [row]);
  }
  return map;
};

const isLiveAt = (row: PromotionItemRow, now: Date) => {
  const { startsAt, endsAt } = row.promotion;
  return (!startsAt || startsAt <= now) && (!endsAt || endsAt > now);
};

/**
 * The cheapest live promotion for each product. Overlaps are refused when
 * promotions are edited; picking the lowest price is only the tie-break for
 * one that slipped through (e.g. two admins saving at once).
 */
const resolve = (
  products: PricedProduct[],
  entries: EntriesByProduct,
  now: Date,
) => {
  const result = new Map<string, ResolvedPromotion>();
  for (const { id, price } of products) {
    const listPrice = price ?? 0;
    if (listPrice <= 0) continue;
    let best: ResolvedPromotion | null = null;
    for (const row of entries.get(id) ?? []) {
      if (!isLiveAt(row, now)) continue;
      const salePrice = promotionPrice(listPrice, row.promotion);
      if (salePrice >= listPrice) continue;
      if (best && best.salePrice <= salePrice) continue;
      best = {
        id: row.promotion.id,
        name: row.promotion.name,
        discountType: row.promotion.discountType,
        discountValue: row.promotion.discountValue,
        endsAt: row.promotion.endsAt?.toISOString() ?? null,
        salePrice,
        discount: listPrice - salePrice,
      };
    }
    if (best) result.set(id, best);
  }
  return result;
};

@Injectable()
export class PromotionPricingService {
  private snapshot: { loadedAt: number; entries: EntriesByProduct } | null =
    null;
  /** Shared by concurrent cache misses so they cost one query. */
  private loading: Promise<EntriesByProduct> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  private version = 0;

  /**
   * Bumped by every admin change, so other promotion caches (e.g. the shop's
   * flash sales) can tell theirs is stale without their own wiring.
   */
  get cacheVersion() {
    return this.version;
  }

  /** Drop the snapshot after an admin change to promotions. */
  invalidate() {
    this.version += 1;
    this.snapshot = null;
    this.loading = null;
  }

  /**
   * Live promotions for storefront listings, from a short-lived snapshot of
   * every not-yet-ended promotion item. Liveness is re-checked against the
   * clock on each call, so scheduled promotions start on time.
   */
  async resolveCached(products: PricedProduct[]) {
    if (products.length === 0) return new Map<string, ResolvedPromotion>();
    return (await this.cachedResolver())(products);
  }

  /**
   * Loads the snapshot and returns a synchronous resolver over it, so callers
   * can fetch it alongside their product queries instead of after them.
   */
  async cachedResolver() {
    const entries = await this.getSnapshot();
    const now = new Date();
    return (products: PricedProduct[]) => resolve(products, entries, now);
  }

  /** Straight from the database, for pricing an order at checkout. */
  async resolveFresh(
    products: PricedProduct[],
    db: Pick<Prisma.TransactionClient, 'promotionItem'> = this.prisma,
  ) {
    if (products.length === 0) return new Map<string, ResolvedPromotion>();
    const now = new Date();
    const ids = products.map((p) => p.id);
    const rows = await db.promotionItem.findMany({
      where: {
        promotion: notEndedWhere(now),
        OR: [
          { courseId: { in: ids } },
          { mockTestId: { in: ids } },
          { flashcardId: { in: ids } },
        ],
      },
      select: itemSelect,
    });
    return resolve(products, groupByProduct(rows), now);
  }

  private async getSnapshot(): Promise<EntriesByProduct> {
    const cached = this.snapshot;
    if (cached && Date.now() - cached.loadedAt < PROMOTION_CACHE_TTL_MS) {
      return cached.entries;
    }
    if (this.loading) return this.loading;

    const loading = this.prisma.promotionItem
      .findMany({
        where: { promotion: notEndedWhere(new Date()) },
        select: itemSelect,
      })
      .then((rows) => {
        const entries = groupByProduct(rows);
        // Skip storing if invalidated while this query was running.
        if (this.loading === loading) {
          this.snapshot = { loadedAt: Date.now(), entries };
        }
        return entries;
      })
      .finally(() => {
        if (this.loading === loading) this.loading = null;
      });
    this.loading = loading;
    return loading;
  }
}
