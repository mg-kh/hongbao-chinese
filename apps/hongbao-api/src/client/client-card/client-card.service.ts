import { Injectable } from '@nestjs/common';
import type { FilterClientCardQuery } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { activeEnrollmentWhere } from '../../utils/enrollment';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';

@Injectable()
export class ClientCardService {
  constructor(private readonly prisma: PrismaService) {}

  // Only cards from decks the user has an active enrollment in.
  async findAll(
    userId: string,
    { categoryId, flashcardId }: FilterClientCardQuery = {},
  ) {
    return withErrorHandling(async () => {
      const res = await this.prisma.card.findMany({
        where: {
          ...(flashcardId && { flashcardId }),
          flashcard: {
            ...(categoryId && { categoryId }),
            enrollments: { some: { userId, ...activeEnrollmentWhere() } },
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
