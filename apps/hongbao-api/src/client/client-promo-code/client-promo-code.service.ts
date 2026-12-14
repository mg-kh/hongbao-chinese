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
}: UseClientPromoCodeDto): ProductTarget => {
  if (mockTestId)
    return { kind: 'mockTest', field: 'mockTestId', id: mockTestId };
  if (flashcardId)
    return { kind: 'flashcard', field: 'flashcardId', id: flashcardId };
  return { kind: 'course', field: 'courseId', id: courseId! };
};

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
          courses: promoCode.courses.map((c) => c.course),
          mockTests: promoCode.mockTests.map((m) => m.mockTest),
          flashcards: promoCode.flashcards.map((f) => f.flashcard),
        };
      });

      return successResponse({ data });
    });
  }

  async applyPromoCode(data: UseClientPromoCodeDto, userId: string) {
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
        const promoCode = await tx.promoCode.findUnique({
          where: { code },
          include: {
            courses: { select: { courseId: true } },
            mockTests: { select: { mockTestId: true } },
            flashcards: { select: { flashcardId: true } },
            _count: { select: { redemptions: { where: { userId } } } },
          },
        });
        if (!promoCode)
          throw new BadRequestException('Invalid promo code code');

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
        // A promo code with no attached products applies to everything; otherwise
        // the product must be in the attached list for its type.
        const attached = {
          course: promoCode.courses.map((c) => c.courseId),
          mockTest: promoCode.mockTests.map((m) => m.mockTestId),
          flashcard: promoCode.flashcards.map((f) => f.flashcardId),
        };
        const hasRestrictions =
          attached.course.length +
            attached.mockTest.length +
            attached.flashcard.length >
          0;
        if (hasRestrictions && !attached[target.kind].includes(target.id)) {
          throw new BadRequestException(
            `This promo code is not applicable to this ${PRODUCT_LABEL[target.kind].toLowerCase()}`,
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
            [target.field]: target.id,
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
      const { code } = data;
      const target = productTarget(data);

      await this.prisma.$transaction(async (tx) => {
        // Only redemptions not yet tied to a placed order can be removed;
        // otherwise removing would free usage limits the order already spent.
        const redemption = await tx.promoCodeRedemption.findFirst({
          where: {
            userId,
            [target.field]: target.id,
            promoCode: { code },
            purchaseItem: null,
          },
          orderBy: { createdAt: 'desc' },
        });
        if (!redemption) {
          throw new NotFoundException(
            `No applied promo code found for this ${PRODUCT_LABEL[target.kind].toLowerCase()}`,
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
