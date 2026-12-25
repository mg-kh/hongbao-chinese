import { Injectable } from '@nestjs/common';
import type { FilterClientCardQuery } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { hasActiveSubscription } from '../../utils/subscription';
import { withErrorHandling } from '../../utils/withErrorHandling';

@Injectable()
export class ClientCardService {
  constructor(private readonly prisma: PrismaService) {}

  // Cards from published decks; empty without an active subscription.
  async findAll(
    userId: string,
    { categoryId, flashcardId }: FilterClientCardQuery = {},
  ) {
    return withErrorHandling(async () => {
      if (!(await hasActiveSubscription(this.prisma, userId))) {
        return successResponse({ data: [] });
      }
      const res = await this.prisma.card.findMany({
        where: {
          ...(flashcardId && { flashcardId }),
          flashcard: {
            ...(categoryId && { categoryId }),
            published: true,
          },
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          cnWord: true,
          pinyin: true,
          type: true,
          meaningEn: true,
          meaningMm: true,
          exampleUsage: true,
          phrases: true,
          flashcard: {
            select: {
              id: true,
              name: true,
              category: { select: { id: true, name: true } },
            },
          },
        },
      });
      return successResponse({ data: res });
    });
  }
}
