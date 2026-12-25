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
import { promoCodeDiscount, type OrderStatus } from '@repo/shared';
import { generateOrderNo } from '../../utils/purchase';
import { successResponse } from '../../utils/response';
import { planOrderWhere } from '../../utils/subscription';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { CreateClientPurchaseDto } from './dto/create-client-purchase.dto';
import { FilterClientPurchaseDto } from './dto/filter-client-purchase.dto';

const purchaseInclude = {
  items: {
    include: {
      course: { select: { id: true, title: true } },
      mockTest: { select: { id: true, title: true } },
      flashcard: { select: { id: true, name: true } },
      plan: { select: { id: true, name: true } },
    },
  },
} satisfies Prisma.PurchaseInclude;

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
      const { planId, promoCode, bankAccountId, transactionNo, totalAmount } =
        data;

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

      const line = await this.buildPlanLine(userId, planId, promoCode);
      // The buyer already transferred the amount they were shown, so an order
      // at any other price is refused instead of silently changed.
      const amountDue = line.price - (line.promoCodeDiscount ?? 0);
      if (totalAmount !== amountDue) {
        throw new ConflictException(
          `The price of this plan is now ${amountDue} MMK. Refresh to see it; if you have already paid, please contact us.`,
        );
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
          // submit, web + API) can't both pass the pending order check.
          await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
          const pending = await tx.purchase.findFirst({
            where: { userId, status: 'PENDING', ...planOrderWhere },
            select: { orderNo: true },
          });
          if (pending) {
            throw new ConflictException(
              `Your order ${pending.orderNo} is still waiting for approval`,
            );
          }

          return tx.purchase.create({
            data: {
              userId,
              orderNo: generateOrderNo(),
              totalAmount: amountDue,
              bankAccountId: bankAccount.id,
              paymentType: bankAccount.bankName,
              transactionNo,
              paymentScreenshotUrl,
              items: { create: line },
            },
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
   * The order line for a plan, priced from the database (not the storefront
   * cache): the promotion live right now, then the buyer's promo code. Name,
   * price and months are snapshots, so later plan edits don't change it.
   */
  private async buildPlanLine(
    userId: string,
    planId: string,
    promoCode: string | undefined,
  ): Promise<Prisma.PurchaseItemUncheckedCreateWithoutPurchaseInput> {
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: { id: planId, isActive: true },
      select: { id: true, name: true, months: true, price: true },
    });
    if (!plan) throw new NotFoundException('This plan is no longer available');

    const promotion = (await this.pricing.resolveFresh([plan])).get(plan.id);
    const price = promotion?.salePrice ?? plan.price;
    const applied = promoCode
      ? await this.findAppliedPromoCode(userId, plan.id, promoCode, price)
      : null;

    return {
      planId: plan.id,
      productName: plan.name,
      price,
      durationMonths: plan.months,
      ...(promotion && {
        promotionId: promotion.id,
        promotionName: promotion.name,
        promotionDiscount: promotion.discount,
      }),
      ...(applied && {
        promoCodeCode: applied.code,
        promoCodeDiscount: applied.discount,
        promoCodeRedemptionId: applied.redemptionId,
      }),
    };
  }

  /**
   * The redemption `promo-code/apply` created when the buyer applied `code` to
   * this plan, not yet used by another order. Its discount is recomputed from
   * the promo code so the order records what was actually taken off.
   */
  private async findAppliedPromoCode(
    userId: string,
    planId: string,
    code: string,
    linePrice: number,
  ) {
    const redemption = await this.prisma.promoCodeRedemption.findFirst({
      where: {
        userId,
        planId,
        promoCode: { code: code.toUpperCase() },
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
        `Promo code ${code} has not been applied to this plan. Please apply it again.`,
      );
    }
    return {
      redemptionId: redemption.id,
      code: redemption.promoCode.code,
      discount: promoCodeDiscount(redemption.promoCode, linePrice),
    };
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
