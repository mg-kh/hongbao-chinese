import { Injectable, NotFoundException } from '@nestjs/common';
import { scheduleCardReview, type TReviewCard } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { assertSubscribed } from '../../utils/content-access';
import { enrolledWhere } from '../../utils/enrollment';
import { successResponse } from '../../utils/response';
import { hasActiveSubscription } from '../../utils/subscription';
import { withErrorHandling } from '../../utils/withErrorHandling';

export const cardReviewSelect = {
  interval: true,
  stability: true,
  difficulty: true,
  reps: true,
  lapses: true,
  lastRating: true,
  dueAt: true,
  lastReviewedAt: true,
} as const;

@Injectable()
export class ClientCardReviewService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * `cardId` + `dueAt` of every card the user has rated, over the same decks
   * as `my-flashcards` (published, enrolled); empty without a subscription.
   */
  async findDueDates(userId: string) {
    return withErrorHandling(async () => {
      if (!(await hasActiveSubscription(this.prisma, userId))) {
        return successResponse({ data: [] });
      }
      const data = await this.prisma.cardReview.findMany({
        where: {
          userId,
          card: {
            flashcard: {
              published: true,
              enrollments: { some: enrolledWhere(userId) },
            },
          },
        },
        select: { cardId: true, dueAt: true },
      });
      return successResponse({ data });
    });
  }

  async review(userId: string, { cardId, rating }: TReviewCard) {
    return withErrorHandling(async () => {
      await assertSubscribed(this.prisma, userId);
      const card = await this.prisma.card.findFirst({
        where: {
          id: cardId,
          flashcard: { published: true },
        },
        select: {
          id: true,
          reviews: { where: { userId }, select: cardReviewSelect },
        },
      });
      if (!card) throw new NotFoundException('Card not found');

      const now = new Date();
      // FSRS-6; no saved review = a new card
      const next = scheduleCardReview(card.reviews[0] ?? null, rating, now);
      const data = {
        ...next,
        lastRating: rating,
        lastReviewedAt: now,
      };

      const review = await this.prisma.cardReview.upsert({
        where: { userId_cardId: { userId, cardId } },
        create: { userId, cardId, ...data },
        update: data,
        select: cardReviewSelect,
      });

      return successResponse({ data: { cardId, review } });
    });
  }
}
