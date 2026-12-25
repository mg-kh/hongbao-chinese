import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { type Prisma } from '@prisma/client';
import { type SubscriptionAccessErrorCode } from '@repo/shared';
import { isSubscriptionActive, planOrderWhere } from './subscription';

const accessDenied = (
  code: SubscriptionAccessErrorCode,
  message: string,
  expiredAt: Date | null = null,
) => new ForbiddenException({ message, errors: { code, expiredAt } });

type Db = Pick<Prisma.TransactionClient, 'subscription' | 'purchase'>;

/**
 * Throws unless the user has an active subscription, which opens every
 * course, mock test and flashcard deck. The 403's `errors.code` says why:
 * waiting for approval, expired, or never subscribed. Returns the expiry.
 */
export const assertSubscribed = async (db: Db, userId: string) => {
  const subscription = await db.subscription.findUnique({
    where: { userId },
    select: { expiredAt: true },
  });
  if (subscription && isSubscriptionActive(subscription)) {
    return { expiredAt: subscription.expiredAt };
  }

  const pending = await db.purchase.findFirst({
    where: { userId, status: 'PENDING', ...planOrderWhere },
    select: { id: true },
  });
  if (pending) {
    throw accessDenied(
      'SUBSCRIPTION_PENDING',
      'Your subscription is waiting for approval',
    );
  }
  if (subscription) {
    throw accessDenied(
      'SUBSCRIPTION_EXPIRED',
      'Your subscription has expired',
      subscription.expiredAt,
    );
  }
  throw accessDenied(
    'NOT_SUBSCRIBED',
    'You need a subscription to open this content',
  );
};

/**
 * Throws unless the user may open the course's content: 404 if there is no
 * such published course; free courses pass, the rest need a subscription.
 */
export const assertCourseAccess = async (
  db: Db & Pick<Prisma.TransactionClient, 'course'>,
  userId: string,
  courseId: string,
) => {
  const course = await db.course.findFirst({
    where: { id: courseId, published: true },
    select: { isFree: true },
  });
  if (!course) throw new NotFoundException('Course not found');
  if (!course.isFree) await assertSubscribed(db, userId);
};
