import { sumBy } from 'lodash';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PromotionPricingService,
  toProductPromotion,
} from '../../promotion/promotion-pricing.service';
import {
  MAX_FLASH_SALE_PRODUCTS,
  MAX_FLASH_SALES,
  promotionPrice,
  PromotionStatus,
  type FlashSale,
} from '@repo/shared';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { FilterShopDto, ProductType } from './dto/filter-shop.dto';

const categorySelect = { select: { id: true, name: true } } as const;

const courseSelect = {
  id: true,
  title: true,
  description: true,
  imageUrl: true,
  includedAssets: true,
  isFree: true,
  price: true,
  perTime: true,
  createdAt: true,
  category: categorySelect,
} satisfies Prisma.CourseSelect;

const mockTestSelect = {
  id: true,
  title: true,
  description: true,
  imageUrl: true,
  price: true,
  perTime: true,
  createdAt: true,
  category: categorySelect,
  quizzes: {
    select: {
      quiz: { select: { _count: { select: { questions: true } } } },
    },
  },
} satisfies Prisma.MockTestSelect;

const flashcardSelect = {
  id: true,
  name: true,
  description: true,
  imageUrl: true,
  price: true,
  createdAt: true,
  category: categorySelect,
  _count: { select: { cards: true } },
} satisfies Prisma.FlashcardSelect;

type ShopCourse = Prisma.CourseGetPayload<{ select: typeof courseSelect }>;
type ShopMockTest = Prisma.MockTestGetPayload<{
  select: typeof mockTestSelect;
}>;
type ShopFlashcard = Prisma.FlashcardGetPayload<{
  select: typeof flashcardSelect;
}>;

const toShopCourse = (course: ShopCourse) => ({
  ...course,
  type: ProductType.COURSE,
});

const toShopMockTest = ({ quizzes, ...mockTest }: ShopMockTest) => ({
  ...mockTest,
  type: ProductType.MOCK_TEST,
  testCount: sumBy(quizzes, (q) => q.quiz._count.questions),
});

// Decks have no access period: sold for lifetime access.
const toShopFlashcard = ({ name, _count, ...flashcard }: ShopFlashcard) => ({
  ...flashcard,
  title: name,
  perTime: 0,
  type: ProductType.FLASHCARD,
  cardCount: _count.cards,
});

type ShopProduct =
  | ReturnType<typeof toShopCourse>
  | ReturnType<typeof toShopMockTest>
  | ReturnType<typeof toShopFlashcard>;

/** A free course stays free whatever its stored price. */
const listPriceOf = (p: ShopProduct) =>
  'isFree' in p && p.isFree ? 0 : (p.price ?? 0);

/** How long flash sales are reused between admin changes. */
const FLASH_SALE_CACHE_TTL_MS = 30_000;

const publishedProductOnly = {
  OR: [
    { course: { published: true } },
    { mockTest: { published: true } },
    { flashcard: { published: true } },
  ],
} satisfies Prisma.PromotionItemWhereInput;

const flashSaleSelect = {
  id: true,
  name: true,
  discountType: true,
  discountValue: true,
  startsAt: true,
  endsAt: true,
  items: {
    where: publishedProductOnly,
    orderBy: { createdAt: 'desc' },
    take: MAX_FLASH_SALE_PRODUCTS,
    select: {
      course: { select: courseSelect },
      mockTest: { select: mockTestSelect },
      flashcard: { select: flashcardSelect },
    },
  },
} satisfies Prisma.PromotionSelect;

type FlashSaleRow = Prisma.PromotionGetPayload<{
  select: typeof flashSaleSelect;
}>;

@Injectable()
export class ShopService {
  private flashSaleCache: {
    loadedAt: number;
    version: number;
    rows: FlashSaleRow[];
  } | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PromotionPricingService,
  ) {}

  async getAllProducts({ type, categoryId }: FilterShopDto) {
    return withErrorHandling(async () => {
      const where = {
        published: true,
        ...(categoryId ? { categoryId } : {}),
      };
      const includes = (t: ProductType) =>
        type === ProductType.ALL || type === t;

      const [courses, mockTests, flashcards, priceWithPromotions] =
        await Promise.all([
          includes(ProductType.COURSE)
            ? this.prisma.course.findMany({ where, select: courseSelect })
            : Promise.resolve<ShopCourse[]>([]),
          includes(ProductType.MOCK_TEST)
            ? this.prisma.mockTest.findMany({ where, select: mockTestSelect })
            : Promise.resolve<ShopMockTest[]>([]),
          includes(ProductType.FLASHCARD)
            ? this.prisma.flashcard.findMany({ where, select: flashcardSelect })
            : Promise.resolve<ShopFlashcard[]>([]),
          this.pricing.cachedResolver(),
        ]);

      const products = [
        ...courses.map(toShopCourse),
        ...mockTests.map(toShopMockTest),
        ...flashcards.map(toShopFlashcard),
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      // `price` stays the list price; `promotion.salePrice` is what it sells
      // for while a promotion is live.
      const promotions = priceWithPromotions(
        products.map((p) => ({ id: p.id, price: listPriceOf(p) })),
      );
      const data = products.map((p) => ({
        ...p,
        promotion: toProductPromotion(promotions.get(p.id)),
      }));

      return successResponse({ data });
    });
  }

  /**
   * Time-boxed promotions for the shop's Flash Sale section: live ones with an
   * end date (soonest-ending first), then upcoming ones (soonest-starting
   * first). Rows are cached briefly; status and prices are worked out per
   * request so a sale flips from upcoming to live on time.
   */
  async getFlashSales() {
    return withErrorHandling(async () => {
      const now = new Date();
      const rows = await this.loadFlashSales();

      const data = rows
        .map((sale): FlashSale<ShopProduct> | null => {
          const status =
            sale.startsAt && sale.startsAt > now
              ? PromotionStatus.SCHEDULED
              : sale.endsAt && sale.endsAt > now
                ? PromotionStatus.LIVE
                : null;
          if (!status) return null;

          const products = sale.items.flatMap((item) => {
            const product = item.course
              ? toShopCourse(item.course)
              : item.mockTest
                ? toShopMockTest(item.mockTest)
                : item.flashcard
                  ? toShopFlashcard(item.flashcard)
                  : null;
            const listPrice = product ? listPriceOf(product) : 0;
            if (!product || listPrice <= 0) return [];
            const flashSalePrice = promotionPrice(listPrice, sale);
            if (flashSalePrice >= listPrice) return [];
            return [
              {
                ...product,
                flashSalePrice,
                // Only a live sale changes what the product costs today.
                promotion:
                  status === PromotionStatus.LIVE
                    ? {
                        id: sale.id,
                        name: sale.name,
                        discountType: sale.discountType,
                        discountValue: sale.discountValue,
                        endsAt: sale.endsAt?.toISOString() ?? null,
                        salePrice: flashSalePrice,
                      }
                    : null,
              },
            ];
          });
          if (products.length === 0) return null;

          return {
            id: sale.id,
            name: sale.name,
            discountType: sale.discountType,
            discountValue: sale.discountValue,
            startsAt: sale.startsAt?.toISOString() ?? null,
            endsAt: sale.endsAt?.toISOString() ?? null,
            status,
            products,
          };
        })
        .filter((sale) => sale !== null)
        // Live before upcoming; each by its next deadline.
        .sort((a, b) => {
          if (a.status !== b.status) {
            return a.status === PromotionStatus.LIVE ? -1 : 1;
          }
          const at = (s: typeof a) =>
            new Date(
              (s.status === PromotionStatus.LIVE ? s.endsAt : s.startsAt) ?? 0,
            ).getTime();
          return at(a) - at(b);
        })
        .slice(0, MAX_FLASH_SALES);

      return successResponse({ data });
    });
  }

  private async loadFlashSales() {
    const version = this.pricing.cacheVersion;
    const cached = this.flashSaleCache;
    if (
      cached &&
      cached.version === version &&
      Date.now() - cached.loadedAt < FLASH_SALE_CACHE_TTL_MS
    ) {
      return cached.rows;
    }

    const now = new Date();
    const rows = await this.prisma.promotion.findMany({
      where: {
        isActive: true,
        OR: [
          // Upcoming.
          { startsAt: { gt: now } },
          // Live with an end date (open-ended sales aren't "flash").
          {
            endsAt: { gt: now },
            OR: [{ startsAt: null }, { startsAt: { lte: now } }],
          },
        ],
      },
      select: flashSaleSelect,
      // A few spare in case some have no published products left.
      take: MAX_FLASH_SALES * 2,
      orderBy: [{ endsAt: 'asc' }, { startsAt: 'asc' }],
    });
    this.flashSaleCache = { loadedAt: Date.now(), version, rows };
    return rows;
  }

  async getProductOverview() {
    return withErrorHandling(async () => {
      const where = { published: true };

      const [courseCount, mockTestCount, flashcardCount] = await Promise.all([
        this.prisma.course.count({ where }),
        this.prisma.mockTest.count({ where }),
        this.prisma.flashcard.count({ where }),
      ]);

      return successResponse({
        data: {
          productCount: courseCount + mockTestCount + flashcardCount,
          courseCount,
          mockTestCount,
          flashcardCount,
        },
      });
    });
  }
}
