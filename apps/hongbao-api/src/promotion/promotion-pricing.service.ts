import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { promotionPrice, type PlanPromotion } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';

/**
 * How long the storefront reuses the live-promotion snapshot. Admin edits on
 * this instance invalidate it at once; other instances catch up within this
 * window. Checkout never uses the snapshot (see `resolveFresh`).
 */
export const PROMOTION_CACHE_TTL_MS = 30_000;

const itemSelect = {
  planId: true,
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

/** A plan's live promotion and what it saves on the list price. */
export type ResolvedPromotion = PlanPromotion & {
  /** List price minus `salePrice`. */
  discount: number;
};

export type PricedPlan = { id: string; price: number };

/** The public part of a resolved promotion, as storefront endpoints send it. */
export const toPlanPromotion = (
  promo: ResolvedPromotion | undefined,
): PlanPromotion | null =>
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

type EntriesByPlan = Map<string, PromotionItemRow[]>;

/** Active and not yet ended: live now, or starting later. */
const notEndedWhere = (now: Date): Prisma.PromotionWhereInput => ({
  isActive: true,
  OR: [{ endsAt: null }, { endsAt: { gt: now } }],
});

const groupByPlan = (rows: PromotionItemRow[]): EntriesByPlan => {
  const map: EntriesByPlan = new Map();
  for (const row of rows) {
    const id = row.planId;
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
 * The cheapest live promotion for each plan. Overlaps are refused when
 * promotions are edited; picking the lowest price is only the tie-break for
 * one that slipped through (e.g. two admins saving at once).
 */
const resolve = (plans: PricedPlan[], entries: EntriesByPlan, now: Date) => {
  const result = new Map<string, ResolvedPromotion>();
  for (const { id, price: listPrice } of plans) {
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
  private snapshot: { loadedAt: number; entries: EntriesByPlan } | null = null;
  /** Shared by concurrent cache misses so they cost one query. */
  private loading: Promise<EntriesByPlan> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  /** Drop the snapshot after an admin change to promotions. */
  invalidate() {
    this.snapshot = null;
    this.loading = null;
  }

  /**
   * Live promotions for the storefront, from a short-lived snapshot of every
   * not-yet-ended promotion item. Returns a synchronous resolver, so callers can
   * load it alongside their plan query. Liveness is checked against the clock,
   * so scheduled promotions start on time.
   */
  async cachedResolver() {
    const entries = await this.getSnapshot();
    const now = new Date();
    return (plans: PricedPlan[]) => resolve(plans, entries, now);
  }

  /** Straight from the database, for pricing an order at checkout. */
  async resolveFresh(
    plans: PricedPlan[],
    db: Pick<Prisma.TransactionClient, 'promotionItem'> = this.prisma,
  ) {
    if (plans.length === 0) return new Map<string, ResolvedPromotion>();
    const now = new Date();
    const ids = plans.map((p) => p.id);
    const rows = await db.promotionItem.findMany({
      where: {
        promotion: notEndedWhere(now),
        planId: { in: ids },
      },
      select: itemSelect,
    });
    return resolve(plans, groupByPlan(rows), now);
  }

  private async getSnapshot(): Promise<EntriesByPlan> {
    const cached = this.snapshot;
    if (cached && Date.now() - cached.loadedAt < PROMOTION_CACHE_TTL_MS) {
      return cached.entries;
    }
    if (this.loading) return this.loading;

    const loading = this.prisma.promotionItem
      .findMany({
        where: {
          planId: { not: null },
          promotion: notEndedWhere(new Date()),
        },
        select: itemSelect,
      })
      .then((rows) => {
        const entries = groupByPlan(rows);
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
