import { Injectable } from '@nestjs/common';
import type { GameWordsQuery } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';

// Most words one request returns. The game is public, so it never hands out
// a whole paid deck in one go - just a random sample big enough to play.
const MAX_WORDS = 200;

// Only what the game needs. Example usage, phrases, reviews etc. stay behind
// enrollment (my-flashcards).
const gameWordSelect = {
  id: true,
  cnWord: true,
  pinyin: true,
  meaningEn: true,
  meaningMm: true,
} as const;

const publishedDeckWhere = { published: true } as const;

const shuffle = <T>(items: T[]) => {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

@Injectable()
export class ClientGameService {
  constructor(private readonly prisma: PrismaService) {}

  // Categories (HSK levels) that have published flashcard cards, with how
  // many - empty levels are left out.
  async findLevels() {
    return withErrorHandling(async () => {
      const res = await this.prisma.category.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          flashcards: {
            where: publishedDeckWhere,
            select: { _count: { select: { cards: true } } },
          },
        },
      });
      const data = res
        .map(({ flashcards, ...category }) => ({
          ...category,
          wordCount: flashcards.reduce((sum, f) => sum + f._count.cards, 0),
        }))
        .filter((level) => level.wordCount > 0);
      return successResponse({ data });
    });
  }

  // A random sample of words from the level's published decks, one per hanzi.
  async findWords({ categoryId }: GameWordsQuery) {
    return withErrorHandling(async () => {
      const cards = await this.prisma.card.findMany({
        where: { flashcard: { ...publishedDeckWhere, categoryId } },
        select: gameWordSelect,
      });
      const seen = new Set<string>();
      const unique = cards.filter(({ cnWord }) => {
        const hanzi = cnWord.trim();
        if (!hanzi || seen.has(hanzi)) return false;
        seen.add(hanzi);
        return true;
      });
      const data = shuffle(unique).slice(0, MAX_WORDS);
      return successResponse({ data });
    });
  }
}
