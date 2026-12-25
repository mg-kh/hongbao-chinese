import { NotFoundException } from '@nestjs/common';
import { type Prisma } from '@prisma/client';
import { ProductType, type EnrollRequest } from '@repo/shared';
import { assertCourseAccess, assertSubscribed } from './content-access';

/** `orderNo` of enrollments users make themselves, without an order. */
export const SELF_ENROLL_ORDER_NO = 'SELF';

/**
 * What the user picked for My learning. It only decides what is listed;
 * whether the content opens is up to the subscription (see content-access).
 */
export const enrolledWhere = (userId: string) =>
  ({ userId, status: 'APPROVED' }) satisfies Prisma.EnrollmentWhereInput;

type Db = Pick<
  Prisma.TransactionClient,
  | 'course'
  | 'mockTest'
  | 'flashcard'
  | 'enrollment'
  | 'subscription'
  | 'purchase'
>;

/**
 * Adds one published course, mock test or deck to the user's My learning.
 * Only for content the user can open: free courses, or anything with an
 * active subscription. Enrolling twice changes nothing.
 */
export const enroll = async (
  db: Db,
  userId: string,
  { type, id }: EnrollRequest,
) => {
  const base = {
    userId,
    orderNo: SELF_ENROLL_ORDER_NO,
    status: 'APPROVED',
    startedAt: new Date(),
  } as const;
  // Revives an old order's enrollment that was never approved.
  const update = { status: 'APPROVED' } as const;

  if (type === ProductType.COURSE) {
    await assertCourseAccess(db, userId, id);
    await db.enrollment.upsert({
      where: { userId_courseId: { userId, courseId: id } },
      create: { ...base, courseId: id },
      update,
    });
    return;
  }

  const published = { where: { id, published: true }, select: { id: true } };
  if (type === ProductType.MOCK_TEST) {
    if (!(await db.mockTest.findFirst(published))) {
      throw new NotFoundException('Mock test not found');
    }
    await assertSubscribed(db, userId);
    await db.enrollment.upsert({
      where: { userId_mockTestId: { userId, mockTestId: id } },
      create: { ...base, mockTestId: id },
      update,
    });
    return;
  }

  if (!(await db.flashcard.findFirst(published))) {
    throw new NotFoundException('Flashcard not found');
  }
  await assertSubscribed(db, userId);
  await db.enrollment.upsert({
    where: { userId_flashcardId: { userId, flashcardId: id } },
    create: { ...base, flashcardId: id },
    update,
  });
};
