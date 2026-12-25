import { PrismaClient } from '@prisma/client';

export type SeedMockTest = {
  title: string;
  description?: string;
  /** Name of the category (see seed/category.ts). */
  category: string;
  /** Access length in months (0 = lifetime). */
};

export const SEED_MOCK_TESTS: SeedMockTest[] = [
  {
    title: 'HSK 1',
    description: 'Mock test for HSK Level 1.',
    category: 'HSK 1',
  },
  {
    title: 'HSK 2',
    description: 'Mock test for HSK Level 2.',
    category: 'HSK 2',
  },
  {
    title: 'HSK 3',
    description: 'Mock test for HSK Level 3.',
    category: 'HSK 3',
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
