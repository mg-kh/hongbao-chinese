import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';

const plansInclude = {
  plans: { select: { plan: { select: { id: true, name: true } } } },
} satisfies Prisma.PromoCodeInclude;

type PromoCodeWithPlans = Prisma.PromoCodeGetPayload<{
  include: typeof plansInclude;
}>;

/** Flattens the join rows into a plain `plans` list. */
const flattenPlans = <T extends PromoCodeWithPlans>({
  plans,
  ...promoCode
}: T) => ({ ...promoCode, plans: plans.map((p) => p.plan) });

@Injectable()
export class PromoCodeService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePromoCodeDto) {
    return withErrorHandling(async () => {
      const { planIds, ...promoCode } = data;
      const res = await this.prisma.promoCode.create({
        data: {
          ...promoCode,
          plans: { create: planIds.map((planId) => ({ planId })) },
        },
        include: plansInclude,
      });
      return successResponse({ data: flattenPlans(res) });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCode.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          ...plansInclude,
          _count: { select: { redemptions: true } },
        },
      });
      const data = res.map(({ _count, ...promoCode }) => ({
        ...flattenPlans(promoCode),
        redemptionCount: _count.redemptions,
      }));
      return successResponse({ data });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const promoCode = await this.prisma.promoCode.findUnique({
        where: { id },
        include: {
          ...plansInclude,
          _count: { select: { redemptions: true } },
        },
      });
      if (!promoCode) throw new NotFoundException('Promo code not found');

      const { _count, ...rest } = promoCode;
      return successResponse({
        data: {
          ...flattenPlans(rest),
          redemptionCount: _count.redemptions,
        },
      });
    });
  }

  async update(id: string, data: UpdatePromoCodeDto) {
    return withErrorHandling(async () => {
      const { planIds, ...promoCode } = data;
      const res = await this.prisma.promoCode.update({
        where: { id },
        data: {
          ...promoCode,
          ...(planIds && {
            plans: {
              deleteMany: {},
              create: planIds.map((planId) => ({ planId })),
            },
          }),
        },
        include: plansInclude,
      });
      return successResponse({ data: flattenPlans(res) });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCode.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
