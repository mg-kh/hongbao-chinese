import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProductType } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';
import { enroll } from './enrollment';

const DAY = 86_400_000;

const setup = ({
  subscribed = false,
  exists = true,
  isFree = false,
}: {
  subscribed?: boolean;
  exists?: boolean;
  isFree?: boolean;
}) => {
  const upsert = jest.fn().mockResolvedValue({});
  const found = jest
    .fn()
    .mockResolvedValue(exists ? { id: 'x', isFree } : null);
  const db = {
    course: { findFirst: found },
    mockTest: { findFirst: found },
    flashcard: { findFirst: found },
    enrollment: { upsert },
    subscription: {
      findUnique: jest
        .fn()
        .mockResolvedValue(
          subscribed ? { expiredAt: new Date(Date.now() + DAY) } : null,
        ),
    },
    purchase: { findFirst: jest.fn().mockResolvedValue(null) },
  } as unknown as PrismaService;
  return { db, upsert };
};

describe('enroll', () => {
  it.each([
    [ProductType.COURSE, { userId_courseId: { userId: 'u', courseId: 'x' } }],
    [
      ProductType.MOCK_TEST,
      { userId_mockTestId: { userId: 'u', mockTestId: 'x' } },
    ],
    [
      ProductType.FLASHCARD,
      { userId_flashcardId: { userId: 'u', flashcardId: 'x' } },
    ],
  ])('needs a subscription for a %s', async (type, where) => {
    const active = setup({ subscribed: true });
    await enroll(active.db, 'u', { type, id: 'x' });
    expect(active.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where, update: { status: 'APPROVED' } }),
    );

    const none = setup({});
    await expect(
      enroll(none.db, 'u', { type, id: 'x' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(none.upsert).not.toHaveBeenCalled();
  });

  it('takes free courses without a subscription', async () => {
    const { db, upsert } = setup({ isFree: true });
    await enroll(db, 'u', { type: ProductType.COURSE, id: 'x' });
    expect(upsert).toHaveBeenCalledTimes(1);
  });

  it.each([ProductType.COURSE, ProductType.MOCK_TEST, ProductType.FLASHCARD])(
    '404s for an unknown or unpublished %s',
    async (type) => {
      const { db, upsert } = setup({ subscribed: true, exists: false });
      await expect(enroll(db, 'u', { type, id: 'x' })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(upsert).not.toHaveBeenCalled();
    },
  );
});
