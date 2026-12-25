import { PrismaService } from '../../prisma/prisma.service';
import { ClientCardReviewService } from './client-card-review.service';

const DAY = 86_400_000;

const setup = (subscribed: boolean) => {
  const rows = [{ cardId: 'c1', dueAt: new Date() }];
  const findMany = jest.fn().mockResolvedValue(rows);
  const prisma = {
    subscription: {
      findUnique: jest
        .fn()
        .mockResolvedValue(
          subscribed ? { expiredAt: new Date(Date.now() + DAY) } : null,
        ),
    },
    cardReview: { findMany },
  } as unknown as PrismaService;
  return { service: new ClientCardReviewService(prisma), findMany, rows };
};

describe('ClientCardReviewService.findDueDates', () => {
  it("returns the user's due dates from published, enrolled decks", async () => {
    const { service, findMany, rows } = setup(true);
    const res = await service.findDueDates('u');
    expect(res.data).toEqual(rows);
    expect(findMany).toHaveBeenCalledWith({
      where: {
        userId: 'u',
        card: {
          flashcard: {
            published: true,
            enrollments: { some: { userId: 'u', status: 'APPROVED' } },
          },
        },
      },
      select: { cardId: true, dueAt: true },
    });
  });

  it('is empty without a subscription', async () => {
    const { service, findMany } = setup(false);
    expect((await service.findDueDates('u')).data).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });
});
