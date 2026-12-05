import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { type Prisma } from '@prisma/client';
import { enrollmentUniqueWhere, isEnrollmentActive } from './enrollment';

/** Sent in `errors.code` of the 403 when a course's content is locked. */
export type CourseAccessErrorCode =
  'ENROLLMENT_EXPIRED' | 'ENROLLMENT_PENDING' | 'NOT_ENROLLED';

const accessDenied = (
  code: CourseAccessErrorCode,
  message: string,
  expiredAt: Date | null = null,
) => new ForbiddenException({ message, errors: { code, expiredAt } });

type Db = Pick<Prisma.TransactionClient, 'course' | 'enrollment'>;

/**
 * Throws unless the user may open the course's content: 404 if the course
 * doesn't exist, otherwise free courses pass and paid ones need an APPROVED,
 * unexpired enrollment - else a 403 whose `errors.code` says why.
 */
export const assertCourseAccess = async (
  db: Db,
  userId: string,
  courseId: string,
) => {
  const course = await db.course.findUnique({
    where: { id: courseId },
    select: { isFree: true },
  });
  if (!course) throw new NotFoundException('Course not found');
  if (course.isFree) return;

  const enrollment = await db.enrollment.findUnique({
    where: enrollmentUniqueWhere(userId, { courseId }),
    select: { status: true, expiredAt: true },
  });
  if (!enrollment) {
    throw accessDenied('NOT_ENROLLED', 'You are not enrolled in this course');
  }
  if (enrollment.status === 'PENDING') {
    throw accessDenied(
      'ENROLLMENT_PENDING',
      'Your enrollment is waiting for approval',
    );
  }
  // isEnrollmentActive is a type guard, so read expiredAt before it narrows.
  const { expiredAt } = enrollment;
  if (!isEnrollmentActive(enrollment)) {
    throw accessDenied(
      'ENROLLMENT_EXPIRED',
      'Your access to this course has expired',
      expiredAt,
    );
  }
};
