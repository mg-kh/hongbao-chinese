import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { omit } from 'lodash';
import {
  ProductType,
  PromotionStatus,
  promotionFieldIssues,
  promotionPrice,
  promotionStatus,
  type PromotableProduct,
  type PromotableProductType,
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
import { PromotableProductQueryDto } from './dto/promotable-product-query.dto';
import { RemovePromotionItemsDto } from './dto/remove-promotion-items.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { PromotionPricingService } from './promotion-pricing.service';

type ProductRef = { productType: PromotableProductType; productId: string };
type Db = Prisma.TransactionClient | PrismaService;

/** A promotion's on-off state and window, as stored. */
type PromotionWindow = {
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
};

const PRODUCT_FIELD = {
  [ProductType.COURSE]: 'courseId',
  [ProductType.MOCK_TEST]: 'mockTestId',
  [ProductType.FLASHCARD]: 'flashcardId',
} as const satisfies Record<PromotableProductType, string>;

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
  _count: { select: { items: true } },
} satisfies Prisma.PromotionSelect;

const timedProductSelect = {
  id: true,
  title: true,
  price: true,
  perTime: true,
  published: true,
} as const;

const itemDetailSelect = {
  id: true,
  course: { select: timedProductSelect },
  mockTest: { select: timedProductSelect },
  flashcard: { select: { id: true, name: true, price: true, published: true } },
} satisfies Prisma.PromotionItemSelect;

const toDate = (iso: string | null | undefined) => (iso ? new Date(iso) : null);

const groupIds = (refs: ProductRef[]) => {
  const ids: Record<PromotableProductType, string[]> = {
    [ProductType.COURSE]: [],
    [ProductType.MOCK_TEST]: [],
    [ProductType.FLASHCARD]: [],
  };
  for (const { productType, productId } of refs)
    ids[productType].push(productId);
  return ids;
};

/** Prisma filter matching promotion items for any of `refs`. */
const itemsForProducts = (
  refs: ProductRef[],
): Prisma.PromotionItemWhereInput[] =>
  Object.entries(groupIds(refs))
    .filter(([, ids]) => ids.length > 0)
    .map(([type, ids]) => ({
      [PRODUCT_FIELD[type as PromotableProductType]]: { in: ids },
    }));

/** Active and not yet ended: live now, or starting later. */
const notEndedWhere = (now: Date): Prisma.PromotionWhereInput => ({
  isActive: true,
  OR: [{ endsAt: null }, { endsAt: { gt: now } }],
});

/** Products for the picker, with the live/upcoming promotions holding them. */
const promotableSelect = (now: Date) => {
  const shared = {
    id: true,
    price: true,
    published: true,
    category: { select: { name: true } },
    promotionItems: {
      where: { promotion: notEndedWhere(now) },
      select: { promotion: { select: { id: true, name: true } } },
    },
  } as const;
  return {
    course: { ...shared, title: true, perTime: true },
    mockTest: { ...shared, title: true, perTime: true },
    flashcard: { ...shared, name: true },
  } satisfies {
    course: Prisma.CourseSelect;
    mockTest: Prisma.MockTestSelect;
    flashcard: Prisma.FlashcardSelect;
  };
};
type PromotableSelect = ReturnType<typeof promotableSelect>;
type PromotableCourse = Prisma.CourseGetPayload<{
  select: PromotableSelect['course'];
}>;
type PromotableMockTest = Prisma.MockTestGetPayload<{
  select: PromotableSelect['mockTest'];
}>;
type PromotableFlashcard = Prisma.FlashcardGetPayload<{
  select: PromotableSelect['flashcard'];
}>;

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

  async create({ items, startsAt, endsAt, ...data }: CreatePromotionDto) {
    return withErrorHandling(async () => {
      const window: PromotionWindow = {
        isActive: data.isActive,
        startsAt: toDate(startsAt),
        endsAt: toDate(endsAt),
      };
      const res = await this.prisma.$transaction(async (tx) => {
        await this.assertProductsExist(tx, items);
        await this.assertNoOverlap(tx, null, window, items);
        return tx.promotion.create({
          data: {
            ...data,
            startsAt: window.startsAt,
            endsAt: window.endsAt,
            items: { createMany: { data: items.map(this.toItemData) } },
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
          const refs = await this.itemRefs(tx, id);
          await this.assertNoOverlap(tx, id, merged, refs);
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
   * Puts products on this promotion in one go. Products already in it are
   * skipped (the per-product uniques make that a no-op, not an error).
   */
  async assignItems(id: string, { items }: AssignPromotionItemsDto) {
    return withErrorHandling(async () => {
      const assigned = await this.prisma.$transaction(async (tx) => {
        const window = await tx.promotion.findUnique({
          where: { id },
          select: { isActive: true, startsAt: true, endsAt: true },
        });
        if (!window) throw new NotFoundException('Promotion not found');

        await this.assertProductsExist(tx, items);
        await this.assertNoOverlap(tx, id, window, items);

        const { count } = await tx.promotionItem.createMany({
          data: items.map((item) => ({
            ...this.toItemData(item),
            promotionId: id,
          })),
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
   * Every product an admin can put on promotion, with the live or upcoming
   * promotions already holding it so the picker can flag clashes.
   */
  async findPromotableProducts({ type }: PromotableProductQueryDto) {
    return withErrorHandling(async () => {
      const wants = (t: PromotableProductType) => !type || type === t;
      const select = promotableSelect(new Date());
      const orderBy = { createdAt: 'desc' } as const;

      const [courses, mockTests, flashcards] = await Promise.all([
        wants(ProductType.COURSE)
          ? this.prisma.course.findMany({ select: select.course, orderBy })
          : Promise.resolve<PromotableCourse[]>([]),
        wants(ProductType.MOCK_TEST)
          ? this.prisma.mockTest.findMany({ select: select.mockTest, orderBy })
          : Promise.resolve<PromotableMockTest[]>([]),
        wants(ProductType.FLASHCARD)
          ? this.prisma.flashcard.findMany({
              select: select.flashcard,
              orderBy,
            })
          : Promise.resolve<PromotableFlashcard[]>([]),
      ]);

      const row = (
        type: PromotableProductType,
        p: {
          id: string;
          title: string;
          price: number | null;
          perTime: number | null;
          published: boolean;
          category: { name: string } | null;
          promotionItems: { promotion: { id: string; name: string } }[];
        },
      ): PromotableProduct => ({
        id: p.id,
        type,
        title: p.title,
        price: p.price ?? 0,
        perTime: p.perTime,
        published: p.published,
        category: p.category?.name ?? null,
        promotions: p.promotionItems.map((i) => i.promotion),
      });

      const data = [
        ...courses.map((c) => row(ProductType.COURSE, c)),
        ...mockTests.map((m) => row(ProductType.MOCK_TEST, m)),
        ...flashcards.map((f) =>
          row(ProductType.FLASHCARD, { ...f, title: f.name, perTime: null }),
        ),
      ];
      return successResponse({ data });
    });
  }

  private toItemData = ({ productType, productId }: ProductRef) => ({
    [PRODUCT_FIELD[productType]]: productId,
  });

  private toItemRow(
    item: Prisma.PromotionItemGetPayload<{ select: typeof itemDetailSelect }>,
    promotion: {
      discountType: PromotionDetail['discountType'];
      discountValue: number;
    },
  ): PromotionItemRow | null {
    const product = item.course
      ? { type: ProductType.COURSE, ...item.course }
      : item.mockTest
        ? { type: ProductType.MOCK_TEST, ...item.mockTest }
        : item.flashcard
          ? {
              type: ProductType.FLASHCARD,
              id: item.flashcard.id,
              title: item.flashcard.name,
              price: item.flashcard.price,
              perTime: null,
              published: item.flashcard.published,
            }
          : null;
    if (!product) return null;
    const listPrice = product.price ?? 0;
    return {
      id: item.id,
      productType: product.type,
      productId: product.id,
      title: product.title,
      published: product.published,
      listPrice,
      perTime: product.perTime,
      promoPrice: promotionPrice(listPrice, promotion),
    };
  }

  private async itemRefs(db: Db, promotionId: string): Promise<ProductRef[]> {
    const rows = await db.promotionItem.findMany({
      where: { promotionId },
      select: { courseId: true, mockTestId: true, flashcardId: true },
    });
    return rows.flatMap(
      ({ courseId, mockTestId, flashcardId }): ProductRef[] => {
        if (courseId)
          return [{ productType: ProductType.COURSE, productId: courseId }];
        if (mockTestId)
          return [
            { productType: ProductType.MOCK_TEST, productId: mockTestId },
          ];
        if (flashcardId)
          return [
            { productType: ProductType.FLASHCARD, productId: flashcardId },
          ];
        return [];
      },
    );
  }

  /**
   * One query per product type present. Sequential on purpose: `db` is a
   * transaction here, and one connection can't run queries in parallel.
   */
  private async assertProductsExist(db: Db, refs: ProductRef[]) {
    if (refs.length === 0) return;
    const ids = groupIds(refs);
    const select = { id: true } as const;
    const courses = ids.course.length
      ? await db.course.findMany({ where: { id: { in: ids.course } }, select })
      : [];
    const mockTests = ids['mock-test'].length
      ? await db.mockTest.findMany({
          where: { id: { in: ids['mock-test'] } },
          select,
        })
      : [];
    const flashcards = ids.flashcard.length
      ? await db.flashcard.findMany({
          where: { id: { in: ids.flashcard } },
          select,
        })
      : [];
    const found = new Set(
      [...courses, ...mockTests, ...flashcards].map((p) => p.id),
    );
    const missing = refs.filter((r) => !found.has(r.productId));
    if (missing.length > 0) {
      throw new BadRequestException(
        `${missing.length} product(s) no longer exist. Refresh and try again.`,
      );
    }
  }

  /**
   * A product may sit in only one promotion at a time: refuses `refs` that
   * another active promotion holds for a period overlapping `window`. Past
   * time never counts, so ended promotions don't block new ones.
   */
  private async assertNoOverlap(
    db: Db,
    promotionId: string | null,
    window: PromotionWindow,
    refs: ProductRef[],
  ) {
    if (!window.isActive || refs.length === 0) return;
    const now = new Date();
    if (window.endsAt && window.endsAt <= now) return;
    const from =
      window.startsAt && window.startsAt > now ? window.startsAt : now;

    const clashes = await db.promotionItem.findMany({
      where: {
        OR: itemsForProducts(refs),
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
        course: { select: { title: true } },
        mockTest: { select: { title: true } },
        flashcard: { select: { name: true } },
        promotion: { select: { name: true } },
      },
    });
    if (clashes.length === 0) return;

    const list = clashes
      .map((c) => {
        const title = c.course?.title ?? c.mockTest?.title ?? c.flashcard?.name;
        return `"${title}" (in "${c.promotion.name}")`;
      })
      .join(', ');
    throw new ConflictException(
      `Already on another promotion for an overlapping period: ${list}`,
    );
  }
}
