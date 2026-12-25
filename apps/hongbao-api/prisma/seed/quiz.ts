import { randomBytes } from 'node:crypto';
import { Prisma, PrismaClient, QuestionType } from '@prisma/client';
import { SEED_COURSES } from './course';
import { SEED_MOCK_TESTS } from './mock_test';

/** Quizzes created in every mock test (course, lesson and sub-lesson get 1). */
export const QUIZZES_PER_MOCK_TEST = 3;

/** A 21-character id in nanoid's alphabet, as the quiz editor expects. */
const nanoid = () =>
  randomBytes(16).toString('base64url').slice(0, 21).padEnd(21, '_');

/**
 * Sample questions in the shapes the web quiz editor saves
 * (see hongbao-web quiz-editor-schema.ts).
 */
function sampleQuestions(): Pick<
  Prisma.QuestionCreateManyInput,
  'type' | 'title' | 'data'
>[] {
  const ni = nanoid();
  const hao = nanoid();
  const xie = nanoid();
  const choiceQuestion = {
    type: QuestionType.MULTIPLE_CHOICES,
    title: 'Choose the correct answer',
    data: {
      questions: [
        {
          value: nanoid(),
          question: '"你好" means ____',
          options: [
            { value: ni, label: 'Hello' },
            { value: hao, label: 'Thank you' },
            { value: xie, label: 'Goodbye' },
          ],
          answer: ni,
        },
      ],
    },
  };

  const trueId = nanoid();
  const falseId = nanoid();
  const trueOrFalse = {
    type: QuestionType.TRUE_OR_FALSE,
    title: 'True or false',
    data: {
      question: '"谢谢" means "Thank you".',
      options: [
        { value: trueId, label: 'True' },
        { value: falseId, label: 'False' },
      ],
      answer: trueId,
    },
  };

  const wo = nanoid();
  const shi = nanoid();
  const xuesheng = nanoid();
  const rearrange = {
    type: QuestionType.REARRANGE,
    title: 'Re-arrange to get the correct answer',
    data: {
      question: 'I am a student.',
      questions: [
        { value: xuesheng, label: '学生' },
        { value: wo, label: '我' },
        { value: shi, label: '是' },
      ],
      answers: [wo, shi, xuesheng],
    },
  };

  return [choiceQuestion, trueOrFalse, rearrange];
}

type SeedQuizInput = {
  title: string;
  description: string;
  userId: string;
  isMockTest?: boolean;
  /** Finds this quiz if it was seeded before (by its attachment). */
  where: Prisma.QuizWhereInput;
  /** Attaches a newly created quiz to its course / lesson / mock test. */
  attach: Pick<
    Prisma.QuizUncheckedCreateInput,
    'courseQuiz' | 'lessonQuiz' | 'subLessonQuiz' | 'mockTestQuiz'
  >;
};

/**
 * Creates (or updates) one quiz with a single section holding the sample
 * questions. On a re-run the section's questions are replaced.
 */
async function seedQuiz(prisma: PrismaClient, input: SeedQuizInput) {
  const { title, description, userId, isMockTest = false } = input;
  const existing = await prisma.quiz.findFirst({
    where: { ...input.where, title },
    select: { id: true },
  });
  const quiz = existing
    ? await prisma.quiz.update({
        where: { id: existing.id },
        data: { description, userId, isMockTest },
      })
    : await prisma.quiz.create({
        data: { title, description, userId, isMockTest, ...input.attach },
      });

  const sectionTitle = 'Section 1';
  const section =
    (await prisma.quizSection.findFirst({
      where: { quizId: quiz.id, title: sectionTitle },
    })) ??
    (await prisma.quizSection.create({
      data: { quizId: quiz.id, title: sectionTitle, order: 0 },
    }));

  await prisma.question.deleteMany({ where: { sectionId: section.id } });
  await prisma.question.createMany({
    data: sampleQuestions().map((q, order) => ({
      ...q,
      order,
      userId,
      sectionId: section.id,
    })),
  });
}

/**
 * -----------------------
 * Seed quizzes
 * -----------------------
 * Attaches quizzes to the seeded content:
 * - 1 quiz to every seeded course, lesson and sub-lesson
 * - QUIZZES_PER_MOCK_TEST quizzes to every seeded mock test
 * Each quiz has one section with sample questions. Run after courses
 * (with their lessons) and mock tests are seeded. Safe to run again.
 */
export async function seedQuizzes(prisma: PrismaClient, userId: string) {
  let count = 0;

  const courses = await prisma.course.findMany({
    where: { title: { in: SEED_COURSES.map((c) => c.title) } },
    include: { lessons: { include: { subLessons: true } } },
  });
  for (const course of courses) {
    await seedQuiz(prisma, {
      title: `${course.title} – Course Quiz`,
      description: `Final quiz for ${course.title}.`,
      userId,
      where: { courseQuiz: { courseId: course.id } },
      attach: { courseQuiz: { create: { courseId: course.id } } },
    });
    count++;

    for (const lesson of course.lessons) {
      await seedQuiz(prisma, {
        title: `${course.title} – ${lesson.title} Quiz`,
        description: `Quiz for ${course.title} – ${lesson.title}.`,
        userId,
        where: { lessonQuiz: { lessonId: lesson.id } },
        attach: { lessonQuiz: { create: { lessonId: lesson.id } } },
      });
      count++;

      for (const subLesson of lesson.subLessons) {
        const label = `${course.title} – ${lesson.title} – ${subLesson.title}`;
        await seedQuiz(prisma, {
          title: `${label} Quiz`,
          description: `Quiz for ${label}.`,
          userId,
          where: { subLessonQuiz: { subLessonId: subLesson.id } },
          attach: {
            subLessonQuiz: { create: { subLessonId: subLesson.id } },
          },
        });
        count++;
      }
    }
  }

  const mockTests = await prisma.mockTest.findMany({
    where: { title: { in: SEED_MOCK_TESTS.map((m) => m.title) } },
  });
  for (const mockTest of mockTests) {
    for (let i = 1; i <= QUIZZES_PER_MOCK_TEST; i++) {
      await seedQuiz(prisma, {
        title: `${mockTest.title} – Mock Test Quiz ${i}`,
        description: `Part ${i} of the ${mockTest.title} mock test.`,
        userId,
        isMockTest: true,
        where: { mockTestQuiz: { mockTestId: mockTest.id } },
        attach: { mockTestQuiz: { create: { mockTestId: mockTest.id } } },
      });
      count++;
    }
  }

  console.log(`Seeded ${count} quizzes`);
}
