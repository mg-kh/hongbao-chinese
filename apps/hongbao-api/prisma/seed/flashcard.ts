import { PrismaClient } from '@prisma/client';

export type SeedFlashcard = {
  name: string;
  description?: string;
  /** Name of the category (see seed/category.ts). */
  category: string;
};

export const SEED_FLASHCARDS: SeedFlashcard[] = [
  {
    name: 'HSK 1',
    description: 'Vocabulary flashcards for HSK Level 1.',
    category: 'HSK 1',
  },
  {
    name: 'HSK 2',
    description: 'Vocabulary flashcards for HSK Level 2.',
    category: 'HSK 2',
  },
  {
    name: 'HSK 3',
    description: 'Vocabulary flashcards for HSK Level 3.',
    category: 'HSK 3',
  },
];

/**
 * -----------------------
 * Seed flashcards
 * -----------------------
 * One flashcard deck per entry, linked to its category. Matches an existing
 * deck by name + category, so it is safe to run again.
 */
export async function seedFlashcards(
  prisma: PrismaClient,
  categoryIds: Record<string, string>,
  flashcards: SeedFlashcard[] = SEED_FLASHCARDS,
) {
  for (const seed of flashcards) {
    const categoryId = categoryIds[seed.category];
    if (!categoryId) throw new Error(`Unknown category "${seed.category}"`);

    const data = {
      name: seed.name,
      description: seed.description,
      published: true,
      categoryId,
    };
    const existing = await prisma.flashcard.findFirst({
      where: { name: seed.name, categoryId },
      select: { id: true },
    });
    if (existing) {
      await prisma.flashcard.update({ where: { id: existing.id }, data });
    } else {
      await prisma.flashcard.create({ data });
    }
  }
  console.log(`Seeded ${flashcards.length} flashcards`);
}
