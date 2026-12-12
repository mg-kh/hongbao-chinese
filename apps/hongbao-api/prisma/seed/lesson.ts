import { PrismaClient } from '@prisma/client';
import { seedSubLessons } from './sub_lesson';

/** Lessons created in every course. */
export const LESSONS_PER_COURSE = 3;

/**
 * -----------------------
 * Seed lessons
 * -----------------------
 * Creates "Lesson 1".."Lesson 3" in the course, each with its sub-lessons.
 * Matches an existing lesson by title within the course, so it is safe to
 * run again.
 */
export async function seedLessons(
  prisma: PrismaClient,
  courseId: string,
  courseTitle: string,
  count: number = LESSONS_PER_COURSE,
) {
  for (let i = 1; i <= count; i++) {
    const title = `Lesson ${i}`;
    const data = {
      courseId,
      title,
      description: `${courseTitle} – ${title}`,
    };
    const existing = await prisma.lesson.findFirst({
      where: { courseId, title },
      select: { id: true },
    });
    const lesson = existing
      ? await prisma.lesson.update({ where: { id: existing.id }, data })
      : await prisma.lesson.create({ data });

    await seedSubLessons(prisma, lesson.id, data.description);
  }
}
