import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { UseClientCouponDto } from './dto/use-client-coupon.dto';

/** Where an assigned coupon stands for this user right now. */
type MyCouponStatus =
  'AVAILABLE' | 'UPCOMING' | 'USED' | 'EXPIRED' | 'INACTIVE' | 'SOLD_OUT';

type ProductKind = 'course' | 'mockTest' | 'flashcard';
type ProductTarget = {
  kind: ProductKind;
  field: 'courseId' | 'mockTestId' | 'flashcardId';
  id: string;
};

const PRODUCT_LABEL: Record<ProductKind, string> = {
  course: 'Course',
  mockTest: 'Mock test',
  flashcard: 'Flashcard',
};

/** The DTO guarantees exactly one product id is set. */
const productTarget = ({
  courseId,
  mockTestId,
  flashcardId,
}: UseClientCouponDto): ProductTarget => {
  if (mockTestId)
    return { kind: 'mockTest', field: 'mockTestId', id: mockTestId };
  if (flashcardId)
    return { kind: 'flashcard', field: 'flashcardId', id: flashcardId };
  return { kind: 'course', field: 'courseId', id: courseId! };
};

@Injectable()
export class ClientCouponService {
  constructor(private readonly prisma: PrismaService) {}

  /** Coupons an admin has given to this user, newest first. */
  async myCoupons(userId: string) {
    return withErrorHandling(async () => {
      const rows = await this.prisma.userCoupon.findMany({
        where: { userId },
        orderBy: { assignedAt: 'desc' },
        select: {
          assignedAt: true,
          coupon: {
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
              courses: {
                select: { course: { select: { id: true, title: true } } },
              },
              mockTests: {
                select: { mockTest: { select: { id: true, title: true } } },
              },
              flashcards: {
                select: { flashcard: { select: { id: true, name: true } } },
              },
              _count: { select: { redemptions: { where: { userId } } } },
            },
          },
        },
      });

      const now = new Date();
      const data = rows.map(({ assignedAt, coupon }) => {
        const timesUsed = coupon._count.redemptions;
        let status: MyCouponStatus = 'AVAILABLE';
        if (!coupon.isActive) status = 'INACTIVE';
        else if (coupon.expiresAt && coupon.expiresAt < now) status = 'EXPIRED';
        else if (
          coupon.perUserLimit != null &&
          timesUsed >= coupon.perUserLimit
        )
          status = 'USED';
        else if (
          coupon.usageLimit != null &&
          coupon.usedCount >= coupon.usageLimit
        )
          status = 'SOLD_OUT';
        else if (coupon.startsAt && coupon.startsAt > now) status = 'UPCOMING';

        return {
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          perUserLimit: coupon.perUserLimit,
          timesUsed,
          startsAt: coupon.startsAt,
          expiresAt: coupon.expiresAt,
          assignedAt,
          status,
          courses: coupon.courses.map((c) => c.course),
          mockTests: coupon.mockTests.map((m) => m.mockTest),
          flashcards: coupon.flashcards.map((f) => f.flashcard),
        };
      });

      return successResponse({ data });
    });
  }

  async applyCoupon(data: UseClientCouponDto, userId: string) {
    return withErrorHandling(async () => {
      const { code } = data;
      const target = productTarget(data);

      const exists = await this.productExists(target);
      if (!exists) {
        throw new BadRequestException(
          `${PRODUCT_LABEL[target.kind]} not found`,
        );
      }

      const redemption = await this.prisma.$transaction(async (tx) => {
        const coupon = await tx.coupon.findUnique({
          where: { code },
          include: {
            courses: { select: { courseId: true } },
            mockTests: { select: { mockTestId: true } },
            flashcards: { select: { flashcardId: true } },
            _count: { select: { redemptions: { where: { userId } } } },
          },
        });
        if (!coupon) throw new BadRequestException('Invalid coupon code');

        const now = new Date();
        if (!coupon.isActive) {
          throw new BadRequestException('This coupon is no longer active');
        }
        if (coupon.startsAt && coupon.startsAt > now) {
          throw new BadRequestException('This coupon is not active yet');
        }
        if (coupon.expiresAt && coupon.expiresAt < now) {
          throw new BadRequestException('This coupon has expired');
        }
        // A coupon with no attached products applies to everything; otherwise
        // the product must be in the attached list for its type.
        const attached = {
          course: coupon.courses.map((c) => c.courseId),
          mockTest: coupon.mockTests.map((m) => m.mockTestId),
          flashcard: coupon.flashcards.map((f) => f.flashcardId),
        };
        const hasRestrictions =
          attached.course.length +
            attached.mockTest.length +
            attached.flashcard.length >
          0;
        if (hasRestrictions && !attached[target.kind].includes(target.id)) {
          throw new BadRequestException(
            `This coupon is not applicable to this ${PRODUCT_LABEL[target.kind].toLowerCase()}`,
          );
        }
        if (
          coupon.perUserLimit != null &&
          coupon._count.redemptions >= coupon.perUserLimit
        ) {
          throw new BadRequestException(
            'You have already used this coupon the maximum number of times',
          );
        }

        const { count } = await tx.coupon.updateMany({
          where: {
            id: coupon.id,
            OR: [
              { usageLimit: null },
              { usedCount: { lt: coupon.usageLimit ?? 0 } },
            ],
          },
          data: { usedCount: { increment: 1 } },
        });
        if (count === 0) {
          throw new BadRequestException(
            'This coupon has reached its usage limit',
          );
        }

        const created = await tx.couponRedemption.create({
          data: {
            couponId: coupon.id,
            userId,
            [target.field]: target.id,
            discount: coupon.discountValue,
          },
        });

        return { redemption: created, coupon };
      });

      return successResponse({
        data: {
          redemptionId: redemption.redemption.id,
          couponId: redemption.coupon.id,
          code: redemption.coupon.code,
          discountType: redemption.coupon.discountType,
          discountValue: redemption.coupon.discountValue,
        },
      });
    });
  }

  async removeCoupon(data: UseClientCouponDto, userId: string) {
    return withErrorHandling(async () => {
      const { code } = data;
      const target = productTarget(data);

      await this.prisma.$transaction(async (tx) => {
        // Only redemptions not yet tied to a placed order can be removed;
        // otherwise removing would free usage limits the order already spent.
        const redemption = await tx.couponRedemption.findFirst({
          where: {
            userId,
            [target.field]: target.id,
            coupon: { code },
            purchaseItem: null,
          },
          orderBy: { createdAt: 'desc' },
        });
        if (!redemption) {
          throw new NotFoundException(
            `No applied coupon found for this ${PRODUCT_LABEL[target.kind].toLowerCase()}`,
          );
        }

        await tx.couponRedemption.delete({ where: { id: redemption.id } });

        await tx.coupon.update({
          where: { id: redemption.couponId },
          data: { usedCount: { decrement: 1 } },
        });
      });

      return successResponse({ data: null, message: 'Coupon removed' });
    });
  }

  private async productExists({ kind, id }: ProductTarget) {
    const where = { where: { id }, select: { id: true } };
    switch (kind) {
      case 'course':
        return !!(await this.prisma.course.findUnique(where));
      case 'mockTest':
        return !!(await this.prisma.mockTest.findUnique(where));
      case 'flashcard':
        return !!(await this.prisma.flashcard.findUnique(where));
    }
  }
}
