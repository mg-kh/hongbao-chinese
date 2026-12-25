import { PrismaClient } from '@prisma/client';

/** Public sample clip, so the player has real media to load. */
export const SAMPLE_VIDEO_URL =
  'https://samplelib.com/preview/mp4/sample-5s.mp4';

/** Videos created in every sub-lesson. */
export const VIDEOS_PER_SUB_LESSON = 3;

/**
 * -----------------------
 * Seed videos
 * -----------------------
 * Creates "Video 1".."Video 3" in the sub-lesson. Matches an existing video
 * by title within the sub-lesson, so it is safe to run again.
 */
export async function seedVideos(
  prisma: PrismaClient,
  subLessonId: string,
  subLessonLabel: string,
  count: number = VIDEOS_PER_SUB_LESSON,
) {
  for (let i = 1; i <= count; i++) {
    const title = `Video ${i}`;
    const data = {
      subLessonId,
      title,
      description: `${subLessonLabel} – ${title}`,
      url: SAMPLE_VIDEO_URL,
      duration: 5,
    };
    const existing = await prisma.video.findFirst({
      where: { subLessonId, title },
      select: { id: true },
    });
    if (existing) {
      await prisma.video.update({ where: { id: existing.id }, data });
    } else {
      await prisma.video.create({ data });
    }
  }
}
