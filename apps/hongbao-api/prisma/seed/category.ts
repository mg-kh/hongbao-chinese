import { PrismaClient } from '@prisma/client';

export type SeedCategory = {
  name: string;
  description?: string;
};

export const SEED_CATEGORIES: SeedCategory[] = [
  { name: 'HSK 1', description: 'HSK Level 1' },
  { name: 'HSK 2', description: 'HSK Level 2' },
  { name: 'HSK 3', description: 'HSK Level 3' },
  { name: 'HSK 4', description: 'HSK Level 4' },
  { name: 'HSK 5', description: 'HSK Level 5' },
];

/**
 * -----------------------
 * Seed categories
 * -----------------------
 * Upserts by the unique `name`, so it is safe to run again. Returns the
 * category ids keyed by name.
 */
export async function seedCategories(
  prisma: PrismaClient,
  categories: SeedCategory[] = SEED_CATEGORIES,
): Promise<Record<string, string>> {
  const ids: Record<string, string> = {};
  for (const { name, description } of categories) {
    const category = await prisma.category.upsert({
      where: { name },
      update: { description },
      create: { name, description },
      select: { id: true },
    });
    ids[name] = category.id;
  }
  console.log(`Seeded ${categories.length} categories`);
  return ids;
}
