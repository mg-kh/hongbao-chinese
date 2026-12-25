import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { assertCourseAccess, assertSubscribed } from './content-access';

const DAY = 86_400_000;
const future = new Date(Date.now() + DAY);
const past = new Date(Date.now() - DAY);

const db = ({
  expiredAt,
  pending = false,
  course = null,
}: {
  expiredAt?: Date;
  pending?: boolean;
  course?: { isFree: boolean } | null;
}) =>
  ({
    subscription: {
      findUnique: jest.fn().mockResolvedValue(expiredAt ? { expiredAt } : null),
    },
    purchase: {
      findFirst: jest.fn().mockResolvedValue(pending ? { id: 'o' } : null),
    },
    course: { findFirst: jest.fn().mockResolvedValue(course) },
  }) as unknown as PrismaService;

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    if (!(error instanceof ForbiddenException)) throw error;
    return (error.getResponse() as { errors: { code: string } }).errors.code;
  }
  return null;
};

describe('assertSubscribed', () => {
  it.each([
    ['active', { expiredAt: future }, null],
    [
      'active with a renewal in review',
      { expiredAt: future, pending: true },
      null,
    ],
    ['expired', { expiredAt: past }, 'SUBSCRIPTION_EXPIRED'],
    ['in review', { pending: true }, 'SUBSCRIPTION_PENDING'],
    ['never subscribed', {}, 'NOT_SUBSCRIBED'],
  ])('%s', async (_name, state, expected) => {
    expect(await codeOf(assertSubscribed(db(state), 'u'))).toBe(expected);
  });
});

describe('assertCourseAccess', () => {
  it('opens free courses to everyone and locks the rest', async () => {
    const open = db({ course: { isFree: true } });
    const paid = db({ course: { isFree: false } });
    expect(await codeOf(assertCourseAccess(open, 'u', 'c'))).toBeNull();
    expect(await codeOf(assertCourseAccess(paid, 'u', 'c'))).toBe(
      'NOT_SUBSCRIBED',
    );
  });

  it('404s for an unknown or unpublished course', async () => {
    await expect(
      assertCourseAccess(db({ expiredAt: future }), 'u', 'c'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
