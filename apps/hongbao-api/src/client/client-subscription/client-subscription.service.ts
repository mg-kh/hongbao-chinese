import { Injectable } from '@nestjs/common';
import {
  ProductType,
  SubscriptionState,
  type LibraryItem,
  type MySubscription,
  type SubscriptionPlan,
} from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PromotionPricingService,
  toPlanPromotion,
} from '../../promotion/promotion-pricing.service';
import { enroll, enrolledWhere } from '../../utils/enrollment';
import { paginated } from '../../utils/paginated';
import { successResponse } from '../../utils/response';
import {
  hasActiveSubscription,
  isSubscriptionActive,
  planOrderWhere,
} from '../../utils/subscription';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { EnrollDto } from './dto/enroll.dto';
import { FilterLibraryDto } from './dto/filter-library.dto';

@Injectable()
export class ClientSubscriptionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PromotionPricingService,
  ) {}

  /** Plans on sale, with their live promotion. */
  async getPlans() {
    return withErrorHandling(async () => {
      const [plans, priceWithPromotions] = await Promise.all([
        this.prisma.subscriptionPlan.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { months: 'asc' }],
          select: {
            id: true,
            name: true,
            description: true,
            includes: true,
            isPopular: true,
            months: true,
            price: true,
          },
        }),
        this.pricing.cachedResolver(),
      ]);
      const promotions = priceWithPromotions(plans);
      const data = plans.map((plan): SubscriptionPlan => ({
        ...plan,
        promotion: toPlanPromotion(promotions.get(plan.id)),
      }));
      return successResponse({ data });
    });
  }

  async getMine(userId: string) {
    return withErrorHandling(async () => {
      const [subscription, pending] = await Promise.all([
        this.prisma.subscription.findUnique({
          where: { userId },
          select: {
            startedAt: true,
            expiredAt: true,
            plan: { select: { name: true } },
          },
        }),
        this.prisma.purchase.findFirst({
          where: { userId, status: 'PENDING', ...planOrderWhere },
          orderBy: { createdAt: 'desc' },
          select: {
            orderNo: true,
            createdAt: true,
            items: { select: { productName: true } },
          },
        }),
      ]);

      const state = isSubscriptionActive(subscription)
        ? SubscriptionState.ACTIVE
        : pending
          ? SubscriptionState.PENDING
          : subscription
            ? SubscriptionState.EXPIRED
            : SubscriptionState.NONE;

      const data: MySubscription = {
        state,
        planName: subscription?.plan?.name ?? null,
        startedAt: subscription?.startedAt.toISOString() ?? null,
        expiredAt: subscription?.expiredAt.toISOString() ?? null,
        pendingOrder: pending && {
          orderNo: pending.orderNo,
          planName: pending.items[0]?.productName ?? '',
          createdAt: pending.createdAt.toISOString(),
        },
      };
      return successResponse({ data });
    });
  }

  /**
   * The published content this user enrolled in, latest enrollment first,
   * marked with whether they can open it now. `counts` are per type and
   * ignore the selected type.
   */
  async getLibrary(userId: string, { page, limit, type }: FilterLibraryDto) {
    return withErrorHandling(async () => {
      const [subscribed, enrollments] = await Promise.all([
        hasActiveSubscription(this.prisma, userId),
        this.prisma.enrollment.findMany({
          where: {
            ...enrolledWhere(userId),
            OR: [
              { course: { published: true } },
              { mockTest: { published: true } },
              { flashcard: { published: true } },
            ],
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          select: {
            course: {
              select: { id: true, title: true, imageUrl: true, isFree: true },
            },
            mockTest: { select: { id: true, title: true, imageUrl: true } },
            flashcard: { select: { id: true, name: true, imageUrl: true } },
          },
        }),
      ]);

      const rows = enrollments.flatMap(
        ({ course, mockTest, flashcard }): LibraryItem[] => {
          if (course) {
            return [
              {
                ...course,
                type: ProductType.COURSE,
                hasAccess: subscribed || course.isFree,
              },
            ];
          }
          const paid = { isFree: false, hasAccess: subscribed };
          if (mockTest) {
            return [{ ...mockTest, ...paid, type: ProductType.MOCK_TEST }];
          }
          if (flashcard) {
            const { name, ...rest } = flashcard;
            return [
              { ...rest, ...paid, title: name, type: ProductType.FLASHCARD },
            ];
          }
          return [];
        },
      );
      const countOf = (t: ProductType) =>
        rows.filter((r) => r.type === t).length;
      const selected =
        type === ProductType.ALL ? rows : rows.filter((r) => r.type === type);
      const items = selected.slice((page - 1) * limit, page * limit);

      return successResponse({
        data: {
          ...paginated(items, selected.length, page, limit),
          counts: {
            all: rows.length,
            course: countOf(ProductType.COURSE),
            'mock-test': countOf(ProductType.MOCK_TEST),
            flashcard: countOf(ProductType.FLASHCARD),
          },
        },
      });
    });
  }

  /** Ids of every course, mock test and deck the user enrolled in. */
  async getEnrolledIds(userId: string) {
    return withErrorHandling(async () => {
      const enrollments = await this.prisma.enrollment.findMany({
        where: enrolledWhere(userId),
        select: { courseId: true, mockTestId: true, flashcardId: true },
      });
      const data = enrollments.flatMap(
        (e) => e.courseId ?? e.mockTestId ?? e.flashcardId ?? [],
      );
      return successResponse({ data });
    });
  }

  async enroll(userId: string, body: EnrollDto) {
    return withErrorHandling(async () => {
      await enroll(this.prisma, userId, body);
      return successResponse({ data: body });
    });
  }
}
