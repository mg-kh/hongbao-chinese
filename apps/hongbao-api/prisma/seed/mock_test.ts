import { PrismaClient } from '@prisma/client';
import { seedPrice } from './price';

export type SeedMockTest = {
  title: string;
  description?: string;
  /** Name of the category (see seed/category.ts). */
  category: string;
  price: number;
  /** Access length in months (0 = lifetime). */
  perTime: number;
};

export const SEED_MOCK_TESTS: SeedMockTest[] = [
  {
    title: 'HSK 1',
    description: 'Mock test for HSK Level 1.',
    category: 'HSK 1',
    price: 5000,
    perTime: 1,
  },
  {
    title: 'HSK 2',
    description: 'Mock test for HSK Level 2.',
    category: 'HSK 2',
    price: 10000,
    perTime: 1,
  },
  {
    title: 'HSK 3',
    description: 'Mock test for HSK Level 3.',
    category: 'HSK 3',
    price: 15000,
    perTime: 1,
  },
];

/**
 * -----------------------
 * Seed mock tests
 * -----------------------
 * One mock test per entry, linked to its category. Matches an existing mock
 * test by title + category, so it is safe to run again.
 */
export async function seedMockTests(
  prisma: PrismaClient,
  categoryIds: Record<string, string>,
  mockTests: SeedMockTest[] = SEED_MOCK_TESTS,
) {
  for (const seed of mockTests) {
    const categoryId = categoryIds[seed.category];
    if (!categoryId) throw new Error(`Unknown category "${seed.category}"`);

    const data = {
      title: seed.title,
      description: seed.description,
      price: seedPrice(seed.price, `Mock test "${seed.title}"`),
      perTime: seed.perTime,
      published: true,
      categoryId,
    };
    const existing = await prisma.mockTest.findFirst({
      where: { title: seed.title, categoryId },
      select: { id: true },
    });
    if (existing) {
      await prisma.mockTest.update({ where: { id: existing.id }, data });
    } else {
      await prisma.mockTest.create({ data });
    }
  }
  console.log(`Seeded ${mockTests.length} mock tests`);
}
