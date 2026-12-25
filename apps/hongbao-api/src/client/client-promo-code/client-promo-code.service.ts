import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { UseClientPromoCodeDto } from './dto/use-client-promo-code.dto';

/** Where an assigned promo code stands for this user right now. */
type MyPromoCodeStatus =
  'AVAILABLE' | 'UPCOMING' | 'USED' | 'EXPIRED' | 'INACTIVE' | 'SOLD_OUT';

@Injectable()
export class ClientPromoCodeService {
  constructor(private readonly prisma: PrismaService) {}

  /** Promo codes an admin has given to this user, newest first. */
  async myPromoCodes(userId: string) {
    return withErrorHandling(async () => {
      const rows = await this.prisma.userPromoCode.findMany({
        where: { userId },
        orderBy: { assignedAt: 'desc' },
        select: {
          assignedAt: true,
          promoCode: {
            select: {
              id: true,
              code: true,
              description: true,
              discountType: true,
              discountValue: true,
              usageLimit: true,
              usedCount: true,
              perUserLimit: true,
              isActive: true,
              startsAt: true,
              expiresAt: true,
              plans: { select: { plan: { select: { id: true, name: true } } } },
              _count: { select: { redemptions: { where: { userId } } } },
            },
          },
        },
      });

      const now = new Date();
      const data = rows.map(({ assignedAt, promoCode }) => {
        const timesUsed = promoCode._count.redemptions;
        let status: MyPromoCodeStatus = 'AVAILABLE';
        if (!promoCode.isActive) status = 'INACTIVE';
        else if (promoCode.expiresAt && promoCode.expiresAt < now)
          status = 'EXPIRED';
        else if (
          promoCode.perUserLimit != null &&
          timesUsed >= promoCode.perUserLimit
        )
          status = 'USED';
        else if (
          promoCode.usageLimit != null &&
          promoCode.usedCount >= promoCode.usageLimit
        )
          status = 'SOLD_OUT';
        else if (promoCode.startsAt && promoCode.startsAt > now)
          status = 'UPCOMING';

        return {
          id: promoCode.id,
          code: promoCode.code,
          description: promoCode.description,
          discountType: promoCode.discountType,
          discountValue: promoCode.discountValue,
          perUserLimit: promoCode.perUserLimit,
          timesUsed,
          startsAt: promoCode.startsAt,
          expiresAt: promoCode.expiresAt,
          assignedAt,
          status,
          plans: promoCode.plans.map((p) => p.plan),
        };
      });

      return successResponse({ data });
    });
  }

  async applyPromoCode(data: UseClientPromoCodeDto, userId: string) {
    return withErrorHandling(async () => {
      const { code, planId } = data;

      const plan = await this.prisma.subscriptionPlan.findFirst({
        where: { id: planId, isActive: true },
        select: { id: true },
      });
      if (!plan) throw new BadRequestException('Plan not found');

      const redemption = await this.prisma.$transaction(async (tx) => {
        const promoCode = await tx.promoCode.findUnique({
          where: { code },
          include: {
            plans: { select: { planId: true } },
            _count: { select: { redemptions: { where: { userId } } } },
          },
        });
        if (!promoCode) throw new BadRequestException('Invalid promo code');

        const now = new Date();
        if (!promoCode.isActive) {
          throw new BadRequestException('This promo code is no longer active');
        }
        if (promoCode.startsAt && promoCode.startsAt > now) {
          throw new BadRequestException('This promo code is not active yet');
        }
        if (promoCode.expiresAt && promoCode.expiresAt < now) {
          throw new BadRequestException('This promo code has expired');
        }
        // A promo code with no attached plans applies to all of them.
        if (
          promoCode.plans.length > 0 &&
          !promoCode.plans.some((p) => p.planId === planId)
        ) {
          throw new BadRequestException(
            'This promo code is not applicable to this plan',
          );
        }
        if (
          promoCode.perUserLimit != null &&
          promoCode._count.redemptions >= promoCode.perUserLimit
        ) {
          throw new BadRequestException(
            'You have already used this promo code the maximum number of times',
          );
        }

        const { count } = await tx.promoCode.updateMany({
          where: {
            id: promoCode.id,
            OR: [
              { usageLimit: null },
              { usedCount: { lt: promoCode.usageLimit ?? 0 } },
            ],
          },
          data: { usedCount: { increment: 1 } },
        });
        if (count === 0) {
          throw new BadRequestException(
            'This promo code has reached its usage limit',
          );
        }

        const created = await tx.promoCodeRedemption.create({
          data: {
            promoCodeId: promoCode.id,
            userId,
            planId,
            discount: promoCode.discountValue,
          },
        });

        return { redemption: created, promoCode };
      });

      return successResponse({
        data: {
          redemptionId: redemption.redemption.id,
          promoCodeId: redemption.promoCode.id,
          code: redemption.promoCode.code,
          discountType: redemption.promoCode.discountType,
          discountValue: redemption.promoCode.discountValue,
        },
      });
    });
  }

  async removePromoCode(data: UseClientPromoCodeDto, userId: string) {
    return withErrorHandling(async () => {
      const { code, planId } = data;

      await this.prisma.$transaction(async (tx) => {
        // Only redemptions not yet tied to a placed order can be removed;
        // otherwise removing would free usage limits the order already spent.
        const redemption = await tx.promoCodeRedemption.findFirst({
          where: {
            userId,
            planId,
            promoCode: { code },
            purchaseItem: null,
          },
          orderBy: { createdAt: 'desc' },
        });
        if (!redemption) {
          throw new NotFoundException(
            'No applied promo code found for this plan',
          );
        }

        await tx.promoCodeRedemption.delete({ where: { id: redemption.id } });

        await tx.promoCode.update({
          where: { id: redemption.promoCodeId },
          data: { usedCount: { decrement: 1 } },
        });
      });

      return successResponse({ data: null, message: 'Promo code removed' });
    });
  }
}
