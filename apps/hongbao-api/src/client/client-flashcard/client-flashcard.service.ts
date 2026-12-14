import { Injectable, NotFoundException } from '@nestjs/common';
import type { FilterFlashcardQuery } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PromotionPricingService,
  toProductPromotion,
} from '../../promotion/promotion-pricing.service';
import { cardReviewSelect } from '../client-card-review/client-card-review.service';
import { activeEnrollmentWhere } from '../../utils/enrollment';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';

const flashcardSelect = {
  id: true,
  name: true,
  description: true,
  imageUrl: true,
  price: true,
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
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PromotionPricingService,
  ) {}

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

  // Public pre-purchase preview: deck info and card count, no cards - those
  // come from my-flashcards once the user is enrolled.
  async findOne(id: string) {
    return withErrorHandling(async () => {
      const [res, priceWithPromotions] = await Promise.all([
        this.prisma.flashcard.findFirst({
          where: { id, published: true },
          select: flashcardSelect,
        }),
        this.pricing.cachedResolver(),
      ]);
      if (!res) throw new NotFoundException('Flashcard not found');
      const { _count, ...flashcard } = res;
      const promotion = priceWithPromotions([res]).get(res.id);
      return successResponse({
        data: {
          ...flashcard,
          cardCount: _count.cards,
          promotion: toProductPromotion(promotion),
        },
      });
    });
  }

  // Decks the user currently has access to (active enrollment), with their
  // cards. Unpublished decks stay visible to users who already bought them.
  async findMine(userId: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.flashcard.findMany({
        where: {
          enrollments: { some: { userId, ...activeEnrollmentWhere() } },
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

  // One deck with its cards, only if the user has an active enrollment.
  // 404 (not 403) so it doesn't reveal which paid decks exist.
  async findMineOne(id: string, userId: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.flashcard.findFirst({
        where: {
          id,
          enrollments: { some: { userId, ...activeEnrollmentWhere() } },
        },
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
