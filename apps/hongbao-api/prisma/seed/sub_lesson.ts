import { PrismaClient } from '@prisma/client';
import { seedVideos } from './video';

/** Sub-lessons created in every lesson. */
export const SUB_LESSONS_PER_LESSON = 3;

/**
 * -----------------------
 * Seed sub-lessons
 * -----------------------
 * Creates "Sub Lesson 1".."Sub Lesson 3" in the lesson, each with its videos.
 * Matches an existing sub-lesson by title within the lesson, so it is safe
 * to run again.
 */
export async function seedSubLessons(
  prisma: PrismaClient,
  lessonId: string,
  lessonLabel: string,
  count: number = SUB_LESSONS_PER_LESSON,
) {
  for (let i = 1; i <= count; i++) {
    const title = `Sub Lesson ${i}`;
    const data = {
      lessonId,
      title,
      description: `${lessonLabel} – ${title}`,
    };
    const existing = await prisma.subLesson.findFirst({
      where: { lessonId, title },
      select: { id: true },
    });
    const subLesson = existing
      ? await prisma.subLesson.update({ where: { id: existing.id }, data })
      : await prisma.subLesson.create({ data });

    await seedVideos(prisma, subLesson.id, data.description);
  }
}
