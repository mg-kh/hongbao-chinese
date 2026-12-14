import { PrismaClient } from '@prisma/client';
import { SAMPLE_VIDEO_URL } from './video';

export type SeedHowItWorksVideo = {
  title: string;
  url: string;
  description?: string;
  showOnHomePage?: boolean;
};

export type SeedFestiveGreeting = {
  title: string;
  greeting: string;
  pinyin?: string;
  message?: string;
  /** Banner gradient, as #rrggbb. */
  colorFrom: string;
  colorTo: string;
  /** "YYYY-MM-DD", inclusive, Myanmar time. */
  startDate: string;
  endDate: string;
};

export const SEED_HOW_IT_WORKS_VIDEOS: SeedHowItWorksVideo[] = [
  {
    title: 'Getting Started with Hong Bao',
    url: SAMPLE_VIDEO_URL,
    description: 'Create your account, take the level test and pick a course.',
    showOnHomePage: true,
  },
  {
    title: 'Enrolling in a Course',
    url: SAMPLE_VIDEO_URL,
    description:
      'Choose a course, pay by bank transfer and upload your receipt.',
  },
  {
    title: 'Studying with Lessons and Flashcards',
    url: SAMPLE_VIDEO_URL,
    description:
      'Watch lessons, take quizzes and review words with flashcards.',
  },
];

export const SEED_FESTIVE_GREETINGS: SeedFestiveGreeting[] = [
  {
    title: 'Christmas & New Year 2027',
    greeting: '圣诞快乐，新年快乐',
    pinyin: 'Shèngdàn kuàilè, xīnnián kuàilè',
    message: 'Merry Christmas and Happy New Year!',
    colorFrom: '#14532d',
    colorTo: '#b91c1c',
    startDate: '2026-12-10',
    endDate: '2027-01-03',
  },
  {
    title: 'Chinese New Year 2027',
    greeting: '新年快乐',
    pinyin: 'Xīnnián kuàilè',
    message: 'Happy Year of the Goat! Wishing you health and good fortune.',
    colorFrom: '#8c1515',
    colorTo: '#d91e26',
    startDate: '2027-02-01',
    endDate: '2027-02-20',
  },
];

/** "YYYY-MM-DD" -> the UTC-midnight Date Prisma uses for a @db.Date column. */
const toDbDate = (isoDate: string) => new Date(`${isoDate}T00:00:00.000Z`);

/**
 * -----------------------
 * Seed "how it works" videos
 * -----------------------
 * Active tutorial videos in list order. Matches an existing video by title,
 * so it is safe to run again.
 */
export async function seedHowItWorksVideos(
  prisma: PrismaClient,
  videos: SeedHowItWorksVideo[] = SEED_HOW_IT_WORKS_VIDEOS,
) {
  for (const [sortOrder, seed] of videos.entries()) {
    const data = {
      ...seed,
      showOnHomePage: seed.showOnHomePage ?? false,
      isActive: true,
      sortOrder,
    };
    const existing = await prisma.howItWorksVideo.findFirst({
      where: { title: seed.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.howItWorksVideo.update({ where: { id: existing.id }, data });
    } else {
      await prisma.howItWorksVideo.create({ data });
    }
  }
  console.log(`Seeded ${videos.length} how it works videos`);
}

/**
 * -----------------------
 * Seed festive greetings
 * -----------------------
 * Active home page banners for upcoming festivals. Matches an existing
 * greeting by title, so it is safe to run again.
 */
export async function seedFestiveGreetings(
  prisma: PrismaClient,
  greetings: SeedFestiveGreeting[] = SEED_FESTIVE_GREETINGS,
) {
  for (const seed of greetings) {
    const data = {
      ...seed,
      startDate: toDbDate(seed.startDate),
      endDate: toDbDate(seed.endDate),
      isActive: true,
    };
    const existing = await prisma.festiveGreeting.findFirst({
      where: { title: seed.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.festiveGreeting.update({ where: { id: existing.id }, data });
    } else {
      await prisma.festiveGreeting.create({ data });
    }
  }
  console.log(`Seeded ${greetings.length} festive greetings`);
}
