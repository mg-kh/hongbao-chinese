import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PromotionPricingService } from '../../promotion/promotion-pricing.service';
import { R2Service } from '../../r2/r2.service';
import {
  promotionPrice,
  type EnrollmentStatus,
  type OrderStatus,
  type PromotionDiscount,
} from '@repo/shared';
import {
  activeEnrollmentWhere,
  isEnrollmentActive,
} from '../../utils/enrollment';
import { generateOrderNo, perTimeToDurationDays } from '../../utils/purchase';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { ProductType } from '../shop/dto/filter-shop.dto';
import { CreateClientPurchaseDto } from './dto/create-client-purchase.dto';
import { FilterClientEnrollmentDto } from './dto/filter-client-enrollment.dto';
import { FilterClientPurchaseDto } from './dto/filter-client-purchase.dto';

const purchaseInclude = {
  items: {
    include: {
      course: { select: { id: true, title: true } },
      mockTest: { select: { id: true, title: true } },
      flashcard: { select: { id: true, name: true } },
    },
  },
} satisfies Prisma.PurchaseInclude;

const enrollmentInclude = {
  course: { select: { id: true, title: true, perTime: true, imageUrl: true } },
  mockTest: {
    select: { id: true, title: true, perTime: true, imageUrl: true },
  },
  flashcard: { select: { id: true, name: true, imageUrl: true } },
} satisfies Prisma.EnrollmentInclude;

type ShopProduct = {
  title: string;
  price: number | null;
  perTime: number | null;
};

const productLabel: Record<CheckoutProductType, string> = {
  [ProductType.COURSE]: 'Course',
  [ProductType.MOCK_TEST]: 'Mock test',
  [ProductType.FLASHCARD]: 'Flashcard',
};

type CheckoutProductType =
  CreateClientPurchaseDto['items'][number]['productType'];

/**
 * Price and duration of a cart line. A live `promotion` comes off each unit
 * bought - every month of a timed product (1,000 off saves 1,000 a month),
 * or the single unit of a lifetime one - not off the `perTime` period price.
 */
const toLineSnapshot = (
  product: ShopProduct,
  months: number,
  promotion?: PromotionDiscount,
) => {
  const basePrice = product.price ?? 0;
  const baseDays = perTimeToDurationDays(product.perTime);
  // Lifetime products have no period to multiply.
  if (baseDays === null) {
    return {
      price: promotion ? promotionPrice(basePrice, promotion) : basePrice,
      durationDays: null,
    };
  }

  const chosenMonths = Math.max(months, 1);
  const perTime = product.perTime ?? 1;
  const listMonthlyPrice =
    perTime > 1 ? Math.round(basePrice / perTime) : basePrice;
  const monthlyPrice = promotion
    ? promotionPrice(listMonthlyPrice, promotion)
    : listMonthlyPrice;
  return {
    price: monthlyPrice * chosenMonths,
    durationDays: perTimeToDurationDays(chosenMonths),
  };
};

/** Amount `promoCode` takes off a line costing `linePrice`, clamped to it. */
const promoCodeDiscountFor = (
  promoCode: { discountType: 'PERCENTAGE' | 'FIXED'; discountValue: number },
  linePrice: number,
) => {
  if (linePrice <= 0) return 0;
  const raw =
    promoCode.discountType === 'PERCENTAGE'
      ? (linePrice * promoCode.discountValue) / 100
      : promoCode.discountValue;
  return Math.min(Math.round(raw), linePrice);
};

@Injectable()
export class ClientPurchaseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2: R2Service,
    private readonly pricing: PromotionPricingService,
  ) {}

  async createPurchase(
    data: CreateClientPurchaseDto,
    paymentScreenshot: Express.Multer.File | undefined,
    userId: string,
  ) {
    return withErrorHandling(async () => {
      const { items, bankAccountId, transactionNo, totalAmount } = data;

      if (!paymentScreenshot) {
        throw new BadRequestException('Payment screenshot is required');
      }

      // Only accounts shown at checkout (active) can be paid to.
      const bankAccount = await this.prisma.bankAccount.findFirst({
        where: { id: bankAccountId, isActive: true },
        select: { id: true, bankName: true },
      });
      if (!bankAccount) {
        throw new BadRequestException('Payment method is not available');
      }

      const productIds = items.map((i) => i.productId);
      if (new Set(productIds).size !== productIds.length) {
        throw new BadRequestException('The same product is in the order twice');
      }

      const purchaseItems: Prisma.PurchaseItemCreateManyPurchaseInput[] = [];

      const products = await Promise.all(
        items.map(async ({ productType, productId }) => {
          const product = await this.findPublishedProduct(
            productType,
            productId,
          );
          if (!product) {
            throw new NotFoundException(
              `${productLabel[productType]} ${productId} not found`,
            );
          }
          return product;
        }),
      );
      // Priced from the database, not the storefront cache: the order must
      // reflect the promotions live right now.
      const promotions = await this.pricing.resolveFresh(
        items.map(({ productId }, i) => ({
          id: productId,
          price: products[i].price,
        })),
      );

      for (const [
        i,
        { productType, productId, months, promoCode },
      ] of items.entries()) {
        const product = products[i];
        const promotion = promotions.get(productId);

        const productWhere = {
          [ProductType.COURSE]: { courseId: productId },
          [ProductType.MOCK_TEST]: { mockTestId: productId },
          [ProductType.FLASHCARD]: { flashcardId: productId },
        }[productType];

        // Name/price/duration are snapshotted. The shop sells timed products
        // by the month (price covers `perTime` months), so the line reflects
        // the months the buyer chose, not the product's base period.
        // A live promotion comes off every month bought, so it scales with
        // the chosen duration; a promo code comes off the line total once.
        const listLine = toLineSnapshot(product, months);
        const { price, durationDays } = promotion
          ? toLineSnapshot(product, months, promotion)
          : listLine;
        const appliedPromoCode = promoCode
          ? await this.findAppliedPromoCode(
              userId,
              productWhere,
              promoCode,
              price,
            )
          : null;
        purchaseItems.push({
          ...productWhere,
          productName: product.title,
          price,
          durationDays,
          ...(promotion && {
            promotionId: promotion.id,
            promotionName: promotion.name,
            promotionDiscount: Math.max(listLine.price - price, 0),
          }),
          ...(appliedPromoCode && {
            promoCodeCode: appliedPromoCode.code,
            promoCodeDiscount: appliedPromoCode.discount,
            promoCodeRedemptionId: appliedPromoCode.redemptionId,
          }),
        });
      }
      // Uploaded once the order has passed validation, so rejected orders
      // don't leave slips behind; removed again if the order isn't created.
      const paymentScreenshotUrl =
        await this.r2.uploadPaymentScreenshot(paymentScreenshot);

      // Access is only granted once an admin confirms the payment
      // (PurchasesService.confirmPurchase).
      const res = await this.prisma
        .$transaction(async (tx) => {
          // Serialize checkouts per user so two concurrent orders (double
          // submit, web + API) can't both pass the lifetime duplicate check.
          await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
          await this.assertNoLifetimeDuplicate(tx, userId, purchaseItems);

          const purchase = await tx.purchase.create({
            data: {
              userId,
              orderNo: generateOrderNo(),
              totalAmount,
              bankAccountId: bankAccount.id,
              paymentType: bankAccount.bankName,
              transactionNo,
              paymentScreenshotUrl,
            },
          });

          await this.addPurchaseItems(tx, purchase.id, purchaseItems);
          await this.addPendingEnrollments(
            tx,
            userId,
            purchase.orderNo,
            purchaseItems,
          );

          return tx.purchase.findUniqueOrThrow({
            where: { id: purchase.id },
            include: purchaseInclude,
          });
        })
        .catch(async (error: unknown) => {
          await this.r2.deleteByPublicUrl(paymentScreenshotUrl);
          throw error;
        });

      return successResponse({ data: res });
    });
  }

  /**
   * Lifetime products the user can't order again: ones they already own for
   * life, and ones in an order an admin hasn't reviewed yet. Lifetime access
   * can't stack (a later timed purchase can't extend it either), so another
   * order would only pay twice for the same thing.
   */
  private async findLifetimeLocks(
    db: Pick<Prisma.TransactionClient, 'enrollment' | 'purchaseItem'>,
    userId: string,
  ) {
    const [owned, pending] = await Promise.all([
      db.enrollment.findMany({
        where: { userId, status: 'APPROVED', expiredAt: null },
        select: { courseId: true, mockTestId: true, flashcardId: true },
      }),
      db.purchaseItem.findMany({
        where: { durationDays: null, purchase: { userId, status: 'PENDING' } },
        select: {
          courseId: true,
          mockTestId: true,
          flashcardId: true,
          purchase: { select: { orderNo: true } },
        },
      }),
    ]);

    const idOf = (p: {
      courseId: string | null;
      mockTestId: string | null;
      flashcardId: string | null;
    }) => p.courseId ?? p.mockTestId ?? p.flashcardId;

    const ownedIds = new Set(owned.map(idOf).filter((id) => id !== null));
    // Product id -> order it's waiting in. Owned wins if somehow both.
    const pendingOrders = new Map<string, string>();
    for (const item of pending) {
      const id = idOf(item);
      if (id && !ownedIds.has(id)) pendingOrders.set(id, item.purchase.orderNo);
    }
    return { ownedIds, pendingOrders };
  }

  /** Rejects the order if any line is a lifetime product the user can't buy again. */
  private async assertNoLifetimeDuplicate(
    tx: Prisma.TransactionClient,
    userId: string,
    items: Prisma.PurchaseItemCreateManyPurchaseInput[],
  ) {
    const { ownedIds, pendingOrders } = await this.findLifetimeLocks(
      tx,
      userId,
    );
    for (const item of items) {
      const id = item.courseId ?? item.mockTestId ?? item.flashcardId;
      if (!id) continue;
      if (ownedIds.has(id)) {
        throw new ConflictException(
          `You already own ${item.productName} with lifetime access`,
        );
      }
      const orderNo = pendingOrders.get(id);
      if (orderNo) {
        throw new ConflictException(
          `${item.productName} is already ordered (${orderNo}) and waiting for approval`,
        );
      }
    }
  }

  /** Lifetime products the user can't order again, split by reason. */
  async getLifetimeLockedProducts(userId: string) {
    return withErrorHandling(async () => {
      const { ownedIds, pendingOrders } = await this.findLifetimeLocks(
        this.prisma,
        userId,
      );
      return successResponse({
        data: { owned: [...ownedIds], pending: [...pendingOrders.keys()] },
      });
    });
  }

  /**
   * The redemption `promo-code/apply` created when the buyer applied `code` to
   * this product in the cart, not yet used by another order. Its discount is
   * recomputed from the promo code so the order records what was actually taken
   * off the line.
   */
  private async findAppliedPromoCode(
    userId: string,
    productWhere: Prisma.PromoCodeRedemptionWhereInput,
    code: string,
    linePrice: number,
  ) {
    const redemption = await this.prisma.promoCodeRedemption.findFirst({
      where: {
        userId,
        ...productWhere,
        promoCode: { code },
        purchaseItem: null,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        promoCode: {
          select: { code: true, discountType: true, discountValue: true },
        },
      },
    });
    if (!redemption) {
      throw new BadRequestException(
        `Promo code ${code} has not been applied to this item. Please apply it again.`,
      );
    }
    return {
      redemptionId: redemption.id,
      code: redemption.promoCode.code,
      discount: promoCodeDiscountFor(redemption.promoCode, linePrice),
    };
  }

  private addPurchaseItems(
    tx: Prisma.TransactionClient,
    purchaseId: string,
    items: Prisma.PurchaseItemCreateManyPurchaseInput[],
  ) {
    return tx.purchaseItem.createMany({
      data: items.map((item) => ({ ...item, purchaseId })),
    });
  }

  // PENDING until confirmPurchase activates it. skipDuplicates leaves existing
  // enrollments (e.g. an APPROVED one being renewed) untouched.
  private addPendingEnrollments(
    tx: Prisma.TransactionClient,
    userId: string,
    orderNo: string,
    items: Prisma.PurchaseItemCreateManyPurchaseInput[],
  ) {
    return tx.enrollment.createMany({
      data: items.map(({ courseId, mockTestId, flashcardId }) => ({
        userId,
        orderNo,
        courseId,
        mockTestId,
        flashcardId,
      })),
      skipDuplicates: true,
    });
  }

  private async findPublishedProduct(
    productType: CheckoutProductType,
    id: string,
  ): Promise<ShopProduct | null> {
    const where = { id, published: true };
    switch (productType) {
      case ProductType.COURSE:
        return this.prisma.course.findFirst({ where });
      case ProductType.MOCK_TEST:
        return this.prisma.mockTest.findFirst({ where });
      case ProductType.FLASHCARD: {
        // Decks have no access period: lifetime access.
        const flashcard = await this.prisma.flashcard.findFirst({ where });
        return flashcard
          ? { title: flashcard.name, price: flashcard.price, perTime: null }
          : null;
      }
      default:
        return null;
    }
  }

  async getMyPurchases(query: FilterClientPurchaseDto, userId: string) {
    return withErrorHandling(async () => {
      const { page, limit, status, start_date, end_date } = query;

      // User + date range. The status filter is layered on top, so the
      // per-status counts don't depend on the selected tab.
      const baseWhere: Prisma.PurchaseWhereInput = {
        userId,
        ...((start_date || end_date) && {
          createdAt: {
            ...(start_date && {
              gte: new Date(`${start_date}T00:00:00.000Z`),
            }),
            ...(end_date && {
              lte: new Date(`${end_date}T23:59:59.999Z`),
            }),
          },
        }),
      };
      const withStatus = (s: OrderStatus): Prisma.PurchaseWhereInput => ({
        AND: [baseWhere, { status: s }],
      });
      const where = status ? withStatus(status) : baseWhere;

      const [items, total, all, pending, approved, cancelled] =
        await this.prisma.$transaction([
          this.prisma.purchase.findMany({
            where,
            include: purchaseInclude,
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
          }),
          this.prisma.purchase.count({ where }),
          this.prisma.purchase.count({ where: baseWhere }),
          this.prisma.purchase.count({ where: withStatus('PENDING') }),
          this.prisma.purchase.count({ where: withStatus('APPROVED') }),
          this.prisma.purchase.count({ where: withStatus('CANCELLED') }),
        ]);

      return successResponse({
        data: {
          items,
          page,
          limit,
          total,
          totalPage: Math.ceil(total / limit),
          counts: {
            ALL: all,
            PENDING: pending,
            APPROVED: approved,
            CANCELLED: cancelled,
          },
        },
      });
    });
  }

  async getMyEnrollments(query: FilterClientEnrollmentDto, userId: string) {
    return withErrorHandling(async () => {
      const { page, limit, type, status } = query;
      const now = new Date();

      // EXPIRED is never written by a job: an enrollment stays APPROVED and
      // only its expiredAt passes, so the buckets are derived from both.
      const statusWhere: Record<EnrollmentStatus, Prisma.EnrollmentWhereInput> =
        {
          PENDING: { status: 'PENDING' },
          APPROVED: activeEnrollmentWhere(now),
          EXPIRED: {
            OR: [
              { status: 'EXPIRED' },
              { status: 'APPROVED', expiredAt: { lte: now } },
            ],
          },
        };

      // User + product type. The status filter is layered on top, so the
      // per-status counts don't depend on the selected tab.
      const baseWhere: Prisma.EnrollmentWhereInput = {
        userId,
        ...(type === ProductType.COURSE && { courseId: { not: null } }),
        ...(type === ProductType.MOCK_TEST && { mockTestId: { not: null } }),
        ...(type === ProductType.FLASHCARD && { flashcardId: { not: null } }),
      };
      const withStatus = (
        s: EnrollmentStatus,
      ): Prisma.EnrollmentWhereInput => ({
        AND: [baseWhere, statusWhere[s]],
      });
      const where = status ? withStatus(status) : baseWhere;

      const [items, total, all, pending, approved, expired] =
        await this.prisma.$transaction([
          this.prisma.enrollment.findMany({
            where,
            include: enrollmentInclude,
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit,
          }),
          this.prisma.enrollment.count({ where }),
          this.prisma.enrollment.count({ where: baseWhere }),
          this.prisma.enrollment.count({ where: withStatus('PENDING') }),
          this.prisma.enrollment.count({ where: withStatus('APPROVED') }),
          this.prisma.enrollment.count({ where: withStatus('EXPIRED') }),
        ]);

      return successResponse({
        data: {
          items: items.map((enrollment) => ({
            ...enrollment,
            hasAccess: isEnrollmentActive(enrollment, now),
          })),
          page,
          limit,
          total,
          totalPage: Math.ceil(total / limit),
          counts: {
            ALL: all,
            PENDING: pending,
            APPROVED: approved,
            EXPIRED: expired,
          },
        },
      });
    });
  }

  async getPurchaseDetail(id: string, userId: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.purchase.findFirst({
        where: { id, userId },
        include: purchaseInclude,
      });
      if (!res) {
        throw new NotFoundException('Purchase not found');
      }

      return successResponse({ data: res });
    });
  }
}
