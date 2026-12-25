import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { omit } from 'lodash';
import {
  PromotionStatus,
  promotionFieldIssues,
  promotionPrice,
  promotionStatus,
  type PromotablePlan,
  type PromotionDetail,
  type PromotionItemRow,
  type PromotionListItem,
} from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';
import { paginated } from '../utils/paginated';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { AssignPromotionItemsDto } from './dto/assign-promotion-items.dto';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { FilterPromotionDto } from './dto/filter-promotion.dto';
import { RemovePromotionItemsDto } from './dto/remove-promotion-items.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { PromotionPricingService } from './promotion-pricing.service';

type Db = Prisma.TransactionClient | PrismaService;

/** A promotion's on-off state and window, as stored. */
type PromotionWindow = {
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
};

/** Most conflicts listed in one overlap error. */
const MAX_CONFLICTS_SHOWN = 3;

const listSelect = {
  id: true,
  name: true,
  discountType: true,
  discountValue: true,
  isActive: true,
  startsAt: true,
  endsAt: true,
  createdAt: true,
  _count: { select: { items: { where: { planId: { not: null } } } } },
} satisfies Prisma.PromotionSelect;

const itemDetailSelect = {
  id: true,
  plan: {
    select: {
      id: true,
      name: true,
      months: true,
      price: true,
      isActive: true,
    },
  },
} satisfies Prisma.PromotionItemSelect;

const toDate = (iso: string | null | undefined) => (iso ? new Date(iso) : null);

/** Active and not yet ended: live now, or starting later. */
const notEndedWhere = (now: Date): Prisma.PromotionWhereInput => ({
  isActive: true,
  OR: [{ endsAt: null }, { endsAt: { gt: now } }],
});

const statusWhere = (
  status: PromotionStatus,
  now: Date,
): Prisma.PromotionWhereInput => {
  switch (status) {
    case PromotionStatus.INACTIVE:
      return { isActive: false };
    case PromotionStatus.ENDED:
      return { isActive: true, endsAt: { lte: now } };
    case PromotionStatus.SCHEDULED:
      return { isActive: true, startsAt: { gt: now } };
    case PromotionStatus.LIVE:
      return {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
        ],
      };
  }
};

const toListItem = (
  { _count, ...p }: Prisma.PromotionGetPayload<{ select: typeof listSelect }>,
  now: Date,
): PromotionListItem => ({
  ...p,
  startsAt: p.startsAt?.toISOString() ?? null,
  endsAt: p.endsAt?.toISOString() ?? null,
  createdAt: p.createdAt.toISOString(),
  status: promotionStatus(p, now),
  itemCount: _count.items,
});

@Injectable()
export class PromotionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PromotionPricingService,
  ) {}

  async findAll({ page, limit, status, search }: FilterPromotionDto) {
    return withErrorHandling(async () => {
      const now = new Date();
      const where: Prisma.PromotionWhereInput = {
        ...(status && statusWhere(status, now)),
        ...(search && { name: { contains: search, mode: 'insensitive' } }),
      };
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.promotion.findMany({
          where,
          select: listSelect,
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.promotion.count({ where }),
      ]);
      return successResponse({
        data: paginated(
          rows.map((r) => toListItem(r, now)),
          total,
          page,
          limit,
        ),
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const promotion = await this.prisma.promotion.findUnique({
        where: { id },
        select: {
          ...listSelect,
          description: true,
          items: { select: itemDetailSelect, orderBy: { createdAt: 'desc' } },
        },
      });
      if (!promotion) throw new NotFoundException('Promotion not found');

      const { items, description, ...rest } = promotion;
      const data: PromotionDetail = {
        ...omit(toListItem(rest, new Date()), 'itemCount'),
        description,
        items: items.flatMap((item) => {
          const row = this.toItemRow(item, promotion);
          return row ? [row] : [];
        }),
      };
      return successResponse({ data });
    });
  }

  async create({ planIds, startsAt, endsAt, ...data }: CreatePromotionDto) {
    return withErrorHandling(async () => {
      const window: PromotionWindow = {
        isActive: data.isActive,
        startsAt: toDate(startsAt),
        endsAt: toDate(endsAt),
      };
      const res = await this.prisma.$transaction(async (tx) => {
        await this.assertPlansExist(tx, planIds);
        await this.assertNoOverlap(tx, null, window, planIds);
        return tx.promotion.create({
          data: {
            ...data,
            startsAt: window.startsAt,
            endsAt: window.endsAt,
            items: {
              createMany: { data: planIds.map((planId) => ({ planId })) },
            },
          },
          select: { id: true },
        });
      });
      this.pricing.invalidate();
      return successResponse({ data: res, statusCode: 201 });
    });
  }

  async update(id: string, dto: UpdatePromotionDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.$transaction(async (tx) => {
        const current = await tx.promotion.findUnique({
          where: { id },
          select: {
            discountType: true,
            discountValue: true,
            isActive: true,
            startsAt: true,
            endsAt: true,
          },
        });
        if (!current) throw new NotFoundException('Promotion not found');

        const merged = {
          discountType: dto.discountType ?? current.discountType,
          discountValue: dto.discountValue ?? current.discountValue,
          isActive: dto.isActive ?? current.isActive,
          startsAt:
            dto.startsAt !== undefined
              ? toDate(dto.startsAt)
              : current.startsAt,
          endsAt:
            dto.endsAt !== undefined ? toDate(dto.endsAt) : current.endsAt,
        };
        const [issue] = promotionFieldIssues({
          ...merged,
          startsAt: merged.startsAt?.toISOString(),
          endsAt: merged.endsAt?.toISOString(),
        });
        if (issue) throw new BadRequestException(issue.message);

        // Turning it on or moving its window can make it clash with others.
        const windowChanged =
          dto.isActive !== undefined ||
          dto.startsAt !== undefined ||
          dto.endsAt !== undefined;
        if (windowChanged) {
          const planIds = await this.planIdsOf(tx, id);
          await this.assertNoOverlap(tx, id, merged, planIds);
        }

        return tx.promotion.update({
          where: { id },
          data: {
            ...dto,
            startsAt: merged.startsAt,
            endsAt: merged.endsAt,
          },
          select: { id: true },
        });
      });
      this.pricing.invalidate();
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promotion.delete({
        where: { id },
        select: { id: true },
      });
      this.pricing.invalidate();
      return successResponse({ data: res });
    });
  }

  /**
   * Puts plans on this promotion in one go. Plans already in it are
   * skipped (the promotion + plan unique makes that a no-op, not an error).
   */
  async assignItems(id: string, { planIds }: AssignPromotionItemsDto) {
    return withErrorHandling(async () => {
      const assigned = await this.prisma.$transaction(async (tx) => {
        const window = await tx.promotion.findUnique({
          where: { id },
          select: { isActive: true, startsAt: true, endsAt: true },
        });
        if (!window) throw new NotFoundException('Promotion not found');

        await this.assertPlansExist(tx, planIds);
        await this.assertNoOverlap(tx, id, window, planIds);

        const { count } = await tx.promotionItem.createMany({
          data: planIds.map((planId) => ({ planId, promotionId: id })),
          skipDuplicates: true,
        });
        return count;
      });
      this.pricing.invalidate();
      return successResponse({ data: { assigned } });
    });
  }

  async removeItems(id: string, { itemIds }: RemovePromotionItemsDto) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.promotionItem.deleteMany({
        where: { promotionId: id, id: { in: itemIds } },
      });
      this.pricing.invalidate();
      return successResponse({ data: { removed: count } });
    });
  }

  /**
   * Every plan an admin can put on promotion, with the live or upcoming
   * promotions already holding it so the picker can flag clashes.
   */
  async findPromotablePlans() {
    return withErrorHandling(async () => {
      const plans = await this.prisma.subscriptionPlan.findMany({
        orderBy: [{ sortOrder: 'asc' }, { months: 'asc' }],
        select: {
          id: true,
          name: true,
          months: true,
          price: true,
          isActive: true,
          promotionItems: {
            where: { promotion: notEndedWhere(new Date()) },
            select: { promotion: { select: { id: true, name: true } } },
          },
        },
      });
      const data = plans.map(({ promotionItems, ...plan }): PromotablePlan => ({
        ...plan,
        promotions: promotionItems.map((i) => i.promotion),
      }));
      return successResponse({ data });
    });
  }

  private toItemRow(
    item: Prisma.PromotionItemGetPayload<{ select: typeof itemDetailSelect }>,
    promotion: {
      discountType: PromotionDetail['discountType'];
      discountValue: number;
    },
  ): PromotionItemRow | null {
    // Rows from before subscriptions hold a product instead of a plan.
    if (!item.plan) return null;
    const { id: planId, price: listPrice, ...plan } = item.plan;
    return {
      id: item.id,
      planId,
      ...plan,
      listPrice,
      promoPrice: promotionPrice(listPrice, promotion),
    };
  }

  private async planIdsOf(db: Db, promotionId: string) {
    const rows = await db.promotionItem.findMany({
      where: { promotionId },
      select: { planId: true },
    });
    return rows.flatMap(({ planId }) => (planId ? [planId] : []));
  }

  private async assertPlansExist(db: Db, planIds: string[]) {
    if (planIds.length === 0) return;
    const found = await db.subscriptionPlan.count({
      where: { id: { in: planIds } },
    });
    if (found !== planIds.length) {
      throw new BadRequestException(
        `${planIds.length - found} plan(s) no longer exist. Refresh and try again.`,
      );
    }
  }

  /**
   * A plan may sit in only one promotion at a time: refuses `planIds` that
   * another active promotion holds for a period overlapping `window`. Past
   * time never counts, so ended promotions don't block new ones.
   */
  private async assertNoOverlap(
    db: Db,
    promotionId: string | null,
    window: PromotionWindow,
    planIds: string[],
  ) {
    if (!window.isActive || planIds.length === 0) return;
    const now = new Date();
    if (window.endsAt && window.endsAt <= now) return;
    const from =
      window.startsAt && window.startsAt > now ? window.startsAt : now;

    const clashes = await db.promotionItem.findMany({
      where: {
        planId: { in: planIds },
        promotion: {
          ...(promotionId && { id: { not: promotionId } }),
          isActive: true,
          AND: [
            { OR: [{ endsAt: null }, { endsAt: { gt: from } }] },
            ...(window.endsAt
              ? [
                  {
                    OR: [
                      { startsAt: null },
                      { startsAt: { lt: window.endsAt } },
                    ],
                  },
                ]
              : []),
          ],
        },
      },
      take: MAX_CONFLICTS_SHOWN,
      select: {
        plan: { select: { name: true } },
        promotion: { select: { name: true } },
      },
    });
    if (clashes.length === 0) return;

    const list = clashes
      .map((c) => `"${c.plan?.name}" (in "${c.promotion.name}")`)
      .join(', ');
    throw new ConflictException(
      `Already on another promotion for an overlapping period: ${list}`,
    );
  }
}
