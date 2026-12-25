import { Injectable, NotFoundException } from '@nestjs/common';
import { ProgressEntityType, ProgressStatus } from '@prisma/client';
import {
  gradeAnswer,
  toPlayableQuestion,
  type TQuizSubmitResult,
} from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { assertCourseAccess } from '../../utils/content-access';
import { asQuestionData } from '../../utils/question-data';
import { successResponse } from '../../utils/response';
import selectFromResponse from '../../utils/selectFromResponse';
import { withErrorHandling } from '../../utils/withErrorHandling';

@Injectable()
export class ClientLearningProgressService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------- activity ----------

  /**
   * Completion timestamps from the last `days` days (any entity type), used
   * for the profile's daily streak calendar. Raw timestamps rather than
   * server-bucketed dates, so the client can group them in the user's own
   * timezone.
   *
   * With `year`, returns that calendar year instead of the last `days` days.
   * The range is padded by a day on each side because the client buckets by
   * its local timezone, which can shift a UTC timestamp across Jan 1; the
   * client drops anything outside the year itself.
   */
  async getActivity(userId: string, days: number, year?: number) {
    return withErrorHandling(async () => {
      const DAY_MS = 24 * 60 * 60 * 1000;
      let completedAt: { gte: Date; lt?: Date };

      if (
        year !== undefined &&
        Number.isInteger(year) &&
        year >= 2000 &&
        year <= 9999
      ) {
        completedAt = {
          gte: new Date(Date.UTC(year, 0, 1) - DAY_MS),
          lt: new Date(Date.UTC(year + 1, 0, 1) + DAY_MS),
        };
      } else {
        const span = Number.isFinite(days)
          ? Math.min(Math.max(Math.floor(days), 1), 366)
          : 120;
        completedAt = { gte: new Date(Date.now() - span * DAY_MS) };
      }

      const completed = { userId, status: ProgressStatus.COMPLETED };

      // The earliest completion ever lets the client know how far back the
      // year switcher should go - an account can hold records from before
      // its own createdAt (imports, seeded data).
      const [rows, first] = await Promise.all([
        this.prisma.userProgress.findMany({
          where: { ...completed, completedAt },
          orderBy: { completedAt: 'desc' },
          select: { completedAt: true },
        }),
        this.prisma.userProgress.findFirst({
          where: { ...completed, completedAt: { not: null } },
          orderBy: { completedAt: 'asc' },
          select: { completedAt: true },
        }),
      ]);

      const timestamps = rows
        .map((r) => r.completedAt?.toISOString())
        .filter((d): d is string => !!d);

      return successResponse({
        data: {
          completedAt: timestamps,
          firstCompletedAt: first?.completedAt?.toISOString() ?? null,
        },
      });
    });
  }

  // ---------- video ----------

  async findVideo(id: string, userId: string) {
    return withErrorHandling(async () => {
      await this.assertVideoAccess(id, userId);
      const video = await this.prisma.video.findUniqueOrThrow({
        where: { id },
        select: selectFromResponse([
          'id',
          'title',
          'description',
          'url',
          'duration',
        ]),
      });
      return successResponse({ data: video });
    });
  }

  getCompletedVideos(userId: string) {
    return this.getCompleted(userId, ProgressEntityType.VIDEO);
  }

  async markVideoComplete(userId: string, videoId: string) {
    return withErrorHandling(async () => {
      await this.assertVideoAccess(videoId, userId);
      return this.markComplete(userId, ProgressEntityType.VIDEO, videoId);
    });
  }

  // ---------- quiz ----------

  async findQuiz(id: string, userId: string) {
    return withErrorHandling(async () => {
      const { isFinalAssessment } = await this.assertQuizAccess(id, userId);
      // The final assessment is graded by the server: its answers are only
      // served through the play/submit routes, never here.
      if (isFinalAssessment) throw new NotFoundException('Quiz not found');
      const quiz = await this.prisma.quiz.findUniqueOrThrow({
        where: { id },
        select: selectFromResponse(['id', 'title', 'description']),
      });
      // A question belongs to a quiz either directly (quizId) or through one
      // of its sections (sectionId only, quizId null) - the dashboard and the
      // seed create the latter, so `quiz.questions` alone misses them.
      const questions = await this.prisma.question.findMany({
        where: { OR: [{ quizId: id }, { section: { quizId: id } }] },
        orderBy: [{ createdAt: 'asc' }, { order: 'asc' }],
        select: selectFromResponse([
          'id',
          'title',
          'explanation',
          'order',
          'type',
          'data',
          'sectionId',
        ]),
      });
      return successResponse({ data: { ...quiz, questions } });
    });
  }

  // ---------- played like a mock test ----------

  /** Every question of a quiz: filed under it directly or under one of its
   * sections (see findQuiz). */
  private findQuizQuestions(quizId: string) {
    return this.prisma.question.findMany({
      where: { OR: [{ quizId }, { section: { quizId } }] },
      orderBy: [{ createdAt: 'asc' }, { order: 'asc' }],
      select: {
        id: true,
        title: true,
        explanation: true,
        order: true,
        type: true,
        data: true,
        sectionId: true,
      },
    });
  }

  /**
   * A course quiz (the final assessment, or a lesson / sub lesson quiz with
   * sections) played like a mock test: its sections (audio, time limit) and
   * every question WITHOUT its answer or explanation - submitQuiz grades.
   */
  async findPlayableQuiz(id: string, userId: string) {
    return withErrorHandling(async () => {
      await this.assertQuizAccess(id, userId);

      const [quiz, rawQuestions] = await Promise.all([
        this.prisma.quiz.findUniqueOrThrow({
          where: { id },
          select: {
            ...selectFromResponse(['id', 'title', 'description']),
            courseQuiz: {
              select: { course: { select: { id: true, title: true } } },
            },
            sections: {
              orderBy: { createdAt: 'asc' },
              select: {
                id: true,
                title: true,
                description: true,
                timeLimit: true,
                audioUrl: true,
                order: true,
              },
            },
          },
        }),
        this.findQuizQuestions(id),
      ]);

      const { courseQuiz, sections, ...rest } = quiz;
      // Explanations come back with the graded result, not before.
      const questions = rawQuestions.map((q) =>
        toPlayableQuestion({
          id: q.id,
          title: q.title,
          order: q.order,
          type: q.type,
          sectionId: q.sectionId,
          data: asQuestionData(q.data),
        }),
      );
      const sectionIds = new Set(sections.map((s) => s.id));
      const data = {
        ...rest,
        course: courseQuiz?.course ?? null,
        sections: sections.map((section) => ({
          ...section,
          questions: questions.filter((q) => q.sectionId === section.id),
        })),
        // Questions not filed under any (existing) section.
        questions: questions.filter(
          (q) => !q.sectionId || !sectionIds.has(q.sectionId),
        ),
      };
      return successResponse({ data });
    });
  }

  /**
   * Grades one attempt at a course quiz and returns the score with each
   * question's correct answer and explanation. Submitting counts as finishing
   * it, so the quiz is marked complete; attempts themselves aren't stored.
   */
  async submitQuiz(
    id: string,
    userId: string,
    answers: Record<string, string | string[]>,
  ) {
    return withErrorHandling(async () => {
      await this.assertQuizAccess(id, userId);

      const questions = await this.findQuizQuestions(id);
      // Only the quiz's own questions are graded; unknown ids are ignored.
      const results = questions.map((q) => ({
        questionId: q.id,
        explanation: q.explanation,
        ...gradeAnswer(
          { type: q.type, data: asQuestionData(q.data) },
          answers[q.id],
        ),
      }));
      // Scored per sub question (matching row / multiple-choice block).
      const subs = results.flatMap((r) => r.subs);
      const data: TQuizSubmitResult = {
        score: subs.filter((s) => s.isCorrect).length,
        total: subs.length,
        results,
      };

      await this.markComplete(userId, ProgressEntityType.QUIZ, id);
      return successResponse({ data });
    });
  }

  getCompletedQuizzes(userId: string) {
    return this.getCompleted(userId, ProgressEntityType.QUIZ);
  }

  async markQuizComplete(userId: string, quizId: string) {
    return withErrorHandling(async () => {
      await this.assertQuizAccess(quizId, userId);
      return this.markComplete(userId, ProgressEntityType.QUIZ, quizId);
    });
  }

  // ---------- access ----------

  /**
   * Throws unless the user may open the video: it must belong to a course
   * (as its intro video or through a sub lesson) that the user can access.
   * 404 for unknown or course-less videos.
   */
  private async assertVideoAccess(videoId: string, userId: string) {
    const video = await this.prisma.video.findUnique({
      where: { id: videoId },
      select: {
        courseId: true,
        subLesson: { select: { lesson: { select: { courseId: true } } } },
      },
    });
    const courseId = video?.courseId ?? video?.subLesson?.lesson.courseId;
    if (!courseId) throw new NotFoundException('Video not found');
    await assertCourseAccess(this.prisma, userId, courseId);
  }

  /**
   * Throws unless the user may open the quiz: it must be attached to a course,
   * lesson or sub lesson of a course the user can access. Mock-test question
   * sets are not served here (404) - they have their own subscription-checked
   * endpoint that strips the answers.
   */
  private async assertQuizAccess(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      select: {
        isMockTest: true,
        mockTestQuiz: { select: { mockTestId: true } },
        courseQuiz: { select: { courseId: true } },
        lessonQuiz: { select: { lesson: { select: { courseId: true } } } },
        subLessonQuiz: {
          select: {
            subLesson: {
              select: { lesson: { select: { courseId: true } } },
            },
          },
        },
      },
    });
    const courseId =
      quiz?.courseQuiz?.courseId ??
      quiz?.lessonQuiz?.lesson.courseId ??
      quiz?.subLessonQuiz?.subLesson.lesson.courseId;
    if (!quiz || quiz.isMockTest || quiz.mockTestQuiz || !courseId) {
      throw new NotFoundException('Quiz not found');
    }
    await assertCourseAccess(this.prisma, userId, courseId);
    /** Attached to the course itself rather than a lesson or sub lesson. */
    return { isFinalAssessment: !!quiz.courseQuiz };
  }

  // ---------- shared ----------

  /** Every completed entity id of one type for the user, newest first. */
  private async getCompleted(userId: string, entityType: ProgressEntityType) {
    return withErrorHandling(async () => {
      const progresses = await this.prisma.userProgress.findMany({
        where: { userId, entityType, status: ProgressStatus.COMPLETED },
        orderBy: { completedAt: 'desc' },
        select: { entityId: true },
      });

      const ids = progresses.map((p) => p.entityId);

      return successResponse({ data: { ids, count: ids.length } });
    });
  }

  /** Upserts a COMPLETED progress row. Callers verify the entity exists. */
  private async markComplete(
    userId: string,
    entityType: ProgressEntityType,
    entityId: string,
  ) {
    const now = new Date();
    const progress = await this.prisma.userProgress.upsert({
      where: {
        userId_entityType_entityId: { userId, entityType, entityId },
      },
      create: {
        userId,
        entityType,
        entityId,
        status: ProgressStatus.COMPLETED,
        completedAt: now,
      },
      update: { status: ProgressStatus.COMPLETED, completedAt: now },
    });

    return successResponse({ data: progress });
  }
}
