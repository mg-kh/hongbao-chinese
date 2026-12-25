import { Injectable, NotFoundException } from '@nestjs/common';
import type { FilterFlashcardQuery } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { cardReviewSelect } from '../client-card-review/client-card-review.service';
import { assertSubscribed } from '../../utils/content-access';
import { enrolledWhere } from '../../utils/enrollment';
import { successResponse } from '../../utils/response';
import { hasActiveSubscription } from '../../utils/subscription';
import { withErrorHandling } from '../../utils/withErrorHandling';

const flashcardSelect = {
  id: true,
  name: true,
  description: true,
  imageUrl: true,
  createdAt: true,
  category: { select: { id: true, name: true } },
  _count: { select: { cards: true } },
} as const;

const cardSelect = {
  id: true,
  cnWord: true,
  pinyin: true,
  type: true,
  meaningEn: true,
  meaningMm: true,
  exampleUsage: true,
  phrases: true,
} as const;

// Cards plus the user's own spaced-repetition state (Memo Space).
const cardWithReviewSelect = (userId: string) =>
  ({
    ...cardSelect,
    reviews: { where: { userId }, select: cardReviewSelect },
  }) as const;

// `reviews` holds at most one row per user (unique userId + cardId);
// expose it as `review`, null when the card is new to the user.
const withReview = <T extends { reviews: R[] }, R>({
  reviews,
  ...card
}: T) => ({ ...card, review: reviews[0] ?? null });

@Injectable()
export class ClientFlashcardService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ categoryId }: FilterFlashcardQuery = {}) {
    return withErrorHandling(async () => {
      const res = await this.prisma.flashcard.findMany({
        where: { published: true, ...(categoryId ? { categoryId } : {}) },
        orderBy: { createdAt: 'desc' },
        select: flashcardSelect,
      });
      const data = res.map(({ _count, ...flashcard }) => ({
        ...flashcard,
        cardCount: _count.cards,
      }));
      return successResponse({ data });
    });
  }

  // Public preview: deck info and card count, no cards - those come from
  // my-flashcards once the user has a subscription.
  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.flashcard.findFirst({
        where: { id, published: true },
        select: flashcardSelect,
      });
      if (!res) throw new NotFoundException('Flashcard not found');
      const { _count, ...flashcard } = res;
      return successResponse({
        data: { ...flashcard, cardCount: _count.cards },
      });
    });
  }

  // The published decks the user enrolled in, with their cards; empty without
  // an active subscription.
  async findMine(userId: string) {
    return withErrorHandling(async () => {
      if (!(await hasActiveSubscription(this.prisma, userId))) {
        return successResponse({ data: [] });
      }
      const res = await this.prisma.flashcard.findMany({
        where: {
          published: true,
          enrollments: { some: enrolledWhere(userId) },
        },
        orderBy: { createdAt: 'desc' },
        select: {
          ...flashcardSelect,
          cards: {
            orderBy: { createdAt: 'desc' },
            select: cardWithReviewSelect(userId),
          },
        },
      });
      const data = res.map(({ _count, cards, ...flashcard }) => ({
        ...flashcard,
        cards: cards.map(withReview),
        cardCount: _count.cards,
      }));
      return successResponse({ data });
    });
  }

  // One published deck with its cards. 403 with `errors.code` when the user
  // has no active subscription.
  async findMineOne(id: string, userId: string) {
    return withErrorHandling(async () => {
      await assertSubscribed(this.prisma, userId);
      const res = await this.prisma.flashcard.findFirst({
        where: { id, published: true },
        select: {
          ...flashcardSelect,
          cards: {
            orderBy: { createdAt: 'desc' },
            select: cardWithReviewSelect(userId),
          },
        },
      });
      if (!res) throw new NotFoundException('Flashcard not found');
      const { _count, cards, ...flashcard } = res;
      return successResponse({
        data: {
          ...flashcard,
          cards: cards.map(withReview),
          cardCount: _count.cards,
        },
      });
    });
  }
}
