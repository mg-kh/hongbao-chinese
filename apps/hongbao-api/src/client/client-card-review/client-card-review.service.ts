import { Injectable, NotFoundException } from '@nestjs/common';
import { scheduleCardReview, type TReviewCard } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { activeEnrollmentWhere } from '../../utils/enrollment';
import { successResponse } from '../../utils/response';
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

  async review(userId: string, { cardId, rating }: TReviewCard) {
    return withErrorHandling(async () => {
      // Only cards from a deck the user is actively enrolled in. 404 (not
      // 403) so it doesn't reveal cards of paid decks.
      const card = await this.prisma.card.findFirst({
        where: {
          id: cardId,
          flashcard: {
            enrollments: { some: { userId, ...activeEnrollmentWhere() } },
          },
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
