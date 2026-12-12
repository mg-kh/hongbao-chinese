import { PrismaClient } from '@prisma/client';
import { seedPrice } from './price';

export type SeedFlashcard = {
  name: string;
  description?: string;
  /** Name of the category (see seed/category.ts). */
  category: string;
  price: number;
};

export const SEED_FLASHCARDS: SeedFlashcard[] = [
  {
    name: 'HSK 1',
    description: 'Vocabulary flashcards for HSK Level 1.',
    category: 'HSK 1',
    price: 3000,
  },
  {
    name: 'HSK 2',
    description: 'Vocabulary flashcards for HSK Level 2.',
    category: 'HSK 2',
    price: 6000,
  },
  {
    name: 'HSK 3',
    description: 'Vocabulary flashcards for HSK Level 3.',
    category: 'HSK 3',
    price: 9000,
  },
];

/**
 * -----------------------
 * Seed flashcards
 * -----------------------
 * One flashcard deck per entry, linked to its category. Matches an existing
 * deck by name + category, so it is safe to run again. Flashcards have no
 * perTime: a purchase gives lifetime access.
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
      price: seedPrice(seed.price, `Flashcard "${seed.name}"`),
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
