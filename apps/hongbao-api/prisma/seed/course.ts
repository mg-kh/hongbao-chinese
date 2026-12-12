import { PrismaClient } from '@prisma/client';
import { seedPrice } from './price';
import { seedLessons } from './lesson';

export type SeedCourse = {
  title: string;
  description: string;
  /** Name of the category (see seed/category.ts). */
  category: string;
  price: number;
  /** Access length in months (0 = lifetime). */
  perTime: number;
};

export const SEED_COURSES: SeedCourse[] = [
  {
    title: 'HSK 1',
    description: 'Beginner Mandarin Chinese course for HSK Level 1.',
    category: 'HSK 1',
    price: 15000,
    perTime: 1,
  },
  {
    title: 'HSK 2',
    description: 'Elementary Mandarin Chinese course for HSK Level 2.',
    category: 'HSK 2',
    price: 30000,
    perTime: 1,
  },
  {
    title: 'HSK 3',
    description: 'Intermediate Mandarin Chinese course for HSK Level 3.',
    category: 'HSK 3',
    price: 45000,
    perTime: 1,
  },
];

/**
 * -----------------------
 * Seed courses
 * -----------------------
 * One course per entry, owned by `userId` and linked to its category.
 * Matches an existing course by title + category, so it is safe to run again.
 * Each course gets its lessons, sub-lessons and videos (see seed/lesson.ts).
 */
export async function seedCourses(
  prisma: PrismaClient,
  userId: string,
  categoryIds: Record<string, string>,
  courses: SeedCourse[] = SEED_COURSES,
) {
  for (const seed of courses) {
    const categoryId = categoryIds[seed.category];
    if (!categoryId) throw new Error(`Unknown category "${seed.category}"`);

    const data = {
      title: seed.title,
      description: seed.description,
      price: seedPrice(seed.price, `Course "${seed.title}"`),
      isFree: false,
      perTime: seed.perTime,
      published: true,
      userId,
      categoryId,
    };
    const existing = await prisma.course.findFirst({
      where: { title: seed.title, categoryId },
      select: { id: true },
    });
    const course = existing
      ? await prisma.course.update({ where: { id: existing.id }, data })
      : await prisma.course.create({ data });

    await seedLessons(prisma, course.id, course.title);
  }
  console.log(`Seeded ${courses.length} courses`);
}
