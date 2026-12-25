import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { type Prisma } from '@prisma/client';
import { type DashboardSubscriptionPlan } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateSubscriptionPlanDto } from './dto/create-subscription-plan.dto';
import { UpdateSubscriptionPlanDto } from './dto/update-subscription-plan.dto';

@Injectable()
export class SubscriptionPlanService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSubscriptionPlanDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.$transaction(async (tx) => {
        if (data.isPopular) await this.clearPopular(tx);
        return tx.subscriptionPlan.create({ data });
      });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const plans = await this.prisma.subscriptionPlan.findMany({
        orderBy: [{ sortOrder: 'asc' }, { months: 'asc' }],
        select: {
          id: true,
          name: true,
          description: true,
          includes: true,
          months: true,
          price: true,
          isActive: true,
          isPopular: true,
          sortOrder: true,
          createdAt: true,
          _count: { select: { purchaseItems: true } },
        },
      });
      const data = plans.map(
        ({ _count, createdAt, ...plan }): DashboardSubscriptionPlan => ({
          ...plan,
          createdAt: createdAt.toISOString(),
          orderCount: _count.purchaseItems,
        }),
      );
      return successResponse({ data });
    });
  }

  /** Orders already placed keep the price and months they were sold with. */
  async update(id: string, data: UpdateSubscriptionPlanDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.$transaction(async (tx) => {
        if (data.isPopular) await this.clearPopular(tx, id);
        return tx.subscriptionPlan.update({ where: { id }, data });
      });
      return successResponse({ data: res });
    });
  }

  /** Only one plan is "Most popular": turn it off on the others. */
  private clearPopular(tx: Prisma.TransactionClient, exceptId?: string) {
    return tx.subscriptionPlan.updateMany({
      where: { isPopular: true, id: { not: exceptId } },
      data: { isPopular: false },
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const plan = await this.prisma.subscriptionPlan.findUnique({
        where: { id },
        select: {
          _count: { select: { purchaseItems: true, promoCodes: true } },
        },
      });
      if (!plan) throw new NotFoundException('Plan not found');
      if (plan._count.purchaseItems > 0) {
        throw new ConflictException(
          'This plan has orders and cannot be deleted. Turn it off instead.',
        );
      }
      // A code left with no plans would become valid for every plan.
      if (plan._count.promoCodes > 0) {
        throw new ConflictException(
          'Promo codes are limited to this plan. Remove it from them first.',
        );
      }
      const res = await this.prisma.subscriptionPlan.delete({
        where: { id },
        select: { id: true },
      });
      return successResponse({ data: res });
    });
  }
}
