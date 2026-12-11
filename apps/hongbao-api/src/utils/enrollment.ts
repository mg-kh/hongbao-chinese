import { Enrollment, Prisma } from '@prisma/client';
import { addDays } from 'date-fns';

export type EnrollmentProduct =
  { courseId: string } | { mockTestId: string } | { flashcardId: string };

// Access requires both an APPROVED status and an unexpired (or lifetime) expiry;
// EXPIRED is not written by a job, so status alone is not enough.
export const isEnrollmentActive = (
  enrollment: Pick<Enrollment, 'status' | 'expiredAt'> | null | undefined,
  now = new Date(),
): enrollment is Pick<Enrollment, 'status' | 'expiredAt'> =>
  enrollment?.status === 'APPROVED' &&
  (enrollment.expiredAt === null || enrollment.expiredAt > now);

export const activeEnrollmentWhere = (now = new Date()) =>
  ({
    status: 'APPROVED',
    OR: [{ expiredAt: null }, { expiredAt: { gt: now } }],
  }) satisfies Prisma.EnrollmentWhereInput;

export const enrollmentUniqueWhere = (
  userId: string,
  product: EnrollmentProduct,
): Prisma.EnrollmentWhereUniqueInput => {
  if ('courseId' in product) {
    return { userId_courseId: { userId, courseId: product.courseId } };
  }
  if ('mockTestId' in product) {
    return { userId_mockTestId: { userId, mockTestId: product.mockTestId } };
  }
  return { userId_flashcardId: { userId, flashcardId: product.flashcardId } };
};

export const hasProductAccess = async (
  db: Pick<Prisma.TransactionClient, 'enrollment'>,
  userId: string,
  product: EnrollmentProduct,
) => {
  const enrollment = await db.enrollment.findUnique({
    where: enrollmentUniqueWhere(userId, product),
    select: { status: true, expiredAt: true },
  });
  return isEnrollmentActive(enrollment);
};

/**
 * Grants (or extends) access to one product and returns the new expiry.
 * `days` null = lifetime. Timed access stacks on remaining active time,
 * otherwise starts from `now`; an active lifetime enrollment is never
 * shortened. Callers should lock the user row first so concurrent grants
 * can't both extend from the same expiry.
 */
export const grantEnrollment = async (
  tx: Pick<Prisma.TransactionClient, 'enrollment'>,
  {
    userId,
    orderNo,
    product,
    days,
    now = new Date(),
  }: {
    userId: string;
    orderNo: string;
    product: EnrollmentProduct;
    days: number | null;
    now?: Date;
  },
) => {
  const existing = await tx.enrollment.findUnique({
    where: enrollmentUniqueWhere(userId, product),
  });
  const isActive = isEnrollmentActive(existing, now);

  let expiredAt: Date | null;
  if (days === null) {
    // Lifetime grant.
    expiredAt = null;
  } else if (isActive && existing.expiredAt === null) {
    // Already lifetime; a timed grant can't shorten it.
    expiredAt = null;
  } else {
    // Stack on remaining time if still active, otherwise start from now.
    expiredAt = addDays(
      isActive && existing.expiredAt ? existing.expiredAt : now,
      days,
    );
  }

  if (existing) {
    return tx.enrollment.update({
      where: { id: existing.id },
      data: {
        status: 'APPROVED',
        orderNo,
        expiredAt,
        ...(!isActive && { startedAt: now }),
      },
    });
  }
  return tx.enrollment.create({
    data: {
      userId,
      ...product,
      orderNo,
      status: 'APPROVED',
      startedAt: now,
      expiredAt,
    },
  });
};
