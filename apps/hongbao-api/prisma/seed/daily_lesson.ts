import { randomBytes } from 'node:crypto';
import { Prisma, PrismaClient, QuestionType } from '@prisma/client';

/** A 21-character id in nanoid's alphabet, as the quiz editor expects. */
const nanoid = () =>
  randomBytes(16).toString('base64url').slice(0, 21).padEnd(21, '_');

type SeedChoice = {
  type: typeof QuestionType.MULTIPLE_CHOICES;
  /** Unique: the seed matches existing rows by title. */
  title: string;
  question: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
};

type SeedTrueOrFalse = {
  type: typeof QuestionType.TRUE_OR_FALSE;
  /** Unique: the seed matches existing rows by title. */
  title: string;
  question: string;
  answer: boolean;
};

export type SeedDailyLesson = SeedChoice | SeedTrueOrFalse;

export const SEED_DAILY_LESSONS: SeedDailyLesson[] = [
  {
    type: QuestionType.MULTIPLE_CHOICES,
    title: 'Greetings: 你好',
    question: '"你好" (nǐ hǎo) means ____',
    options: ['Hello', 'Thank you', 'Goodbye', 'Sorry'],
    answer: 0,
  },
  {
    type: QuestionType.MULTIPLE_CHOICES,
    title: 'Numbers: 三',
    question: 'Which character means "three"?',
    options: ['一', '二', '三', '四'],
    answer: 2,
  },
  {
    type: QuestionType.MULTIPLE_CHOICES,
    title: 'Family: 妈妈',
    question: '"妈妈" (māma) means ____',
    options: ['Father', 'Mother', 'Older brother', 'Younger sister'],
    answer: 1,
  },
  {
    type: QuestionType.MULTIPLE_CHOICES,
    title: 'Pinyin: 学生',
    question: 'What is the pinyin of "学生" (student)?',
    options: ['xuéshēng', 'xiānsheng', 'lǎoshī', 'tóngxué'],
    answer: 0,
  },
  {
    type: QuestionType.MULTIPLE_CHOICES,
    title: 'Particles: 吗',
    question: 'Which particle turns "你是老师" into a yes/no question?',
    options: ['的', '了', '吗', '很'],
    answer: 2,
  },
  {
    type: QuestionType.TRUE_OR_FALSE,
    title: 'Vocabulary: 谢谢',
    question: '"谢谢" (xièxie) means "Thank you".',
    answer: true,
  },
  {
    type: QuestionType.TRUE_OR_FALSE,
    title: 'Vocabulary: 水',
    question: '"水" (shuǐ) means "fire".',
    answer: false,
  },
  {
    type: QuestionType.TRUE_OR_FALSE,
    title: 'Tones: mā',
    question: 'In "mā", the mark over the "a" shows the first (high, level) tone.',
    answer: true,
  },
  {
    type: QuestionType.TRUE_OR_FALSE,
    title: 'Days: 星期一',
    question: '"星期一" (xīngqīyī) means "Sunday".',
    answer: false,
  },
  {
    type: QuestionType.TRUE_OR_FALSE,
    title: 'Culture: 红包',
    question: '红包 (hóngbāo) are red envelopes with money, given at Chinese New Year.',
    answer: true,
  },
];

/** `data` in the shapes the web quiz editor saves (see seed/quiz.ts). */
function toData(lesson: SeedDailyLesson): Prisma.InputJsonValue {
  if (lesson.type === QuestionType.TRUE_OR_FALSE) {
    const trueId = nanoid();
    const falseId = nanoid();
    return {
      question: lesson.question,
      options: [
        { value: trueId, label: 'True' },
        { value: falseId, label: 'False' },
      ],
      answer: lesson.answer ? trueId : falseId,
    };
  }
  const options = lesson.options.map((label) => ({ value: nanoid(), label }));
  const answer = options[lesson.answer];
  if (!answer) throw new Error(`Bad answer index in "${lesson.title}"`);
  return {
    questions: [
      {
        value: nanoid(),
        question: lesson.question,
        options,
        answer: answer.value,
      },
    ],
  };
}

/**
 * -----------------------
 * Seed daily lessons
 * -----------------------
 * DailyLesson has no unique column, so rows are matched by title: an
 * existing one is updated, otherwise it is created. Safe to run again.
 */
export async function seedDailyLessons(
  prisma: PrismaClient,
  lessons: SeedDailyLesson[] = SEED_DAILY_LESSONS,
) {
  for (const lesson of lessons) {
    const data = {
      type: lesson.type,
      title: lesson.title,
      data: toData(lesson),
      isActive: true,
    };
    const existing = await prisma.dailyLesson.findFirst({
      where: { title: lesson.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.dailyLesson.update({ where: { id: existing.id }, data });
    } else {
      await prisma.dailyLesson.create({ data });
    }
  }
  console.log(`Seeded ${lessons.length} daily lessons`);
}
