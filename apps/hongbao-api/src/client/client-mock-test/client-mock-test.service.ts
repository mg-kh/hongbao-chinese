import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  gradeAnswer,
  toPlayableQuestion,
  type TQuizSubmitResult,
} from '@repo/shared';
import { sumBy } from 'lodash';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PromotionPricingService,
  toProductPromotion,
} from '../../promotion/promotion-pricing.service';
import {
  enrollmentUniqueWhere,
  isEnrollmentActive,
} from '../../utils/enrollment';
import { asQuestionData } from '../../utils/question-data';
import { successResponse } from '../../utils/response';
import selectFromResponse from '../../utils/selectFromResponse';
import { withErrorHandling } from '../../utils/withErrorHandling';

/** Sent in `errors.code` of the 403 from learn/mock-test-detail. */
export type MockTestAccessErrorCode =
  'ENROLLMENT_EXPIRED' | 'ENROLLMENT_PENDING' | 'NOT_ENROLLED';

const accessDenied = (
  code: MockTestAccessErrorCode,
  message: string,
  expiredAt: Date | null = null,
) => new ForbiddenException({ message, errors: { code, expiredAt } });

@Injectable()
export class ClientMockTestService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PromotionPricingService,
  ) {}

  async getAllMockTests(categoryId?: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.mockTest.findMany({
        where: {
          published: true,
          ...(categoryId ? { categoryId } : {}),
        },
        orderBy: { createdAt: 'desc' },
        select: {
          ...selectFromResponse([
            'id',
            'title',
            'description',
            'imageUrl',
            'price',
            'perTime',
          ]),
          category: { select: { id: true, name: true } },
          quizzes: {
            select: {
              quiz: { select: { _count: { select: { questions: true } } } },
            },
          },
        },
      });
      const data = res.map(({ quizzes, ...mockTest }) => ({
        ...mockTest,
        testCount: sumBy(quizzes, (q) => q.quiz._count.questions),
      }));
      return successResponse({ data });
    });
  }

  /**
   * Public pre-purchase preview: the test's info and the old question sets
   * it includes - no question content or answers.
   */
  async getMockTestDetail(id: string) {
    return withErrorHandling(async () => {
      const [mockTest, priceWithPromotions] = await Promise.all([
        this.prisma.mockTest.findFirst({
          where: { id, published: true },
          select: {
            ...selectFromResponse([
              'id',
              'title',
              'description',
              'imageUrl',
              'price',
              'perTime',
            ]),
            category: { select: { id: true, name: true } },
            quizzes: {
              orderBy: { quiz: { createdAt: 'asc' } },
              select: {
                quiz: {
                  select: {
                    id: true,
                    title: true,
                    description: true,
                    _count: { select: { questions: true } },
                  },
                },
              },
            },
          },
        }),
        this.pricing.cachedResolver(),
      ]);
      if (!mockTest) throw new NotFoundException('Mock test not found');

      const { quizzes: links, ...rest } = mockTest;
      // `selectFromResponse` erases the field types; price is selected.
      const { price } = mockTest as { price?: number | null };
      const promotion = priceWithPromotions([{ id, price: price ?? 0 }]).get(
        id,
      );
      const data = {
        ...rest,
        quizzes: links.map(({ quiz: { id, title, description } }) => ({
          id,
          title,
          description,
        })),
        // Shown as the item's test count once it's in the cart.
        questionCount: sumBy(links, ({ quiz }) => quiz._count.questions),
        promotion: toProductPromotion(promotion),
      };
      return successResponse({ data });
    });
  }

  /**
   * Throws the 403 (with `errors.code`) unless the user has an APPROVED,
   * unexpired enrollment in the mock test. Returns its expiry.
   */
  private async assertActiveEnrollment(mockTestId: string, userId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: enrollmentUniqueWhere(userId, { mockTestId }),
      select: { status: true, expiredAt: true },
    });
    if (!enrollment) {
      throw accessDenied(
        'NOT_ENROLLED',
        'You are not enrolled in this mock test',
      );
    }
    if (enrollment.status === 'PENDING') {
      throw accessDenied(
        'ENROLLMENT_PENDING',
        'Your enrollment is waiting for approval',
      );
    }
    // isEnrollmentActive is a type guard, so read expiredAt before it narrows.
    const { expiredAt } = enrollment;
    if (!isEnrollmentActive(enrollment)) {
      throw accessDenied(
        'ENROLLMENT_EXPIRED',
        'Your access to this mock test has expired',
        expiredAt,
      );
    }
    return { expiredAt };
  }

  /**
   * Mock test detail for the profile page: the old question sets with their
   * question counts. Needs an APPROVED, unexpired enrollment; otherwise a 403
   * with `errors.code` says why (expired / pending / never enrolled).
   */
  async getLearnMockTestDetail(id: string, userId: string) {
    return withErrorHandling(async () => {
      const { expiredAt } = await this.assertActiveEnrollment(id, userId);

      // Enrolled users keep access even if the test is later unpublished.
      const mockTest = await this.prisma.mockTest.findUnique({
        where: { id },
        select: {
          ...selectFromResponse(['id', 'title', 'description']),
          category: { select: { id: true, name: true } },
          quizzes: {
            orderBy: { quiz: { createdAt: 'asc' } },
            select: {
              quiz: {
                select: {
                  id: true,
                  title: true,
                  description: true,
                  _count: { select: { questions: true } },
                },
              },
            },
          },
        },
      });
      if (!mockTest) throw new NotFoundException('Mock test not found');

      const { quizzes: links, ...rest } = mockTest;
      const data = {
        ...rest,
        expiredAt,
        quizzes: links.map(({ quiz: { _count, ...quiz } }) => ({
          ...quiz,
          questionCount: _count.questions,
        })),
        questionCount: sumBy(links, ({ quiz }) => quiz._count.questions),
      };
      return successResponse({ data });
    });
  }

  /**
   * One old question set to answer: its sections (audio, time limit) and every
   * question WITHOUT its answer or explanation - submitLearnMockTestQuiz
   * grades. Same access rule as getLearnMockTestDetail.
   */
  async getLearnMockTestQuiz(id: string, quizId: string, userId: string) {
    return withErrorHandling(async () => {
      await this.assertActiveEnrollment(id, userId);

      const link = await this.prisma.mockTestQuiz.findUnique({
        where: { mockTestId_quizId: { mockTestId: id, quizId } },
        select: {
          mockTest: { select: { id: true, title: true } },
          quiz: {
            select: {
              ...selectFromResponse(['id', 'title', 'description']),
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
              questions: {
                orderBy: { createdAt: 'asc' },
                select: {
                  id: true,
                  title: true,
                  order: true,
                  type: true,
                  data: true,
                  sectionId: true,
                },
              },
            },
          },
        },
      });
      if (!link) throw new NotFoundException('Question set not found');

      const { mockTest, quiz } = link;
      const { questions: rawQuestions, sections, ...rest } = quiz;
      const questions = rawQuestions.map(({ data, ...q }) =>
        toPlayableQuestion({ ...q, data: asQuestionData(data) }),
      );
      const sectionIds = new Set(sections.map((s) => s.id));
      const data = {
        ...rest,
        mockTest,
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
   * Grades one attempt at a question set and returns the score with each
   * question's correct answer and explanation. Nothing is stored - learners
   * can retake as often as they like. Same access rule as the quiz itself.
   */
  async submitLearnMockTestQuiz(
    id: string,
    quizId: string,
    userId: string,
    answers: Record<string, string | string[]>,
  ) {
    return withErrorHandling(async () => {
      await this.assertActiveEnrollment(id, userId);

      const link = await this.prisma.mockTestQuiz.findUnique({
        where: { mockTestId_quizId: { mockTestId: id, quizId } },
        select: {
          quiz: {
            select: {
              questions: {
                orderBy: { createdAt: 'asc' },
                select: { id: true, type: true, data: true, explanation: true },
              },
            },
          },
        },
      });
      if (!link) throw new NotFoundException('Question set not found');

      // Only the set's own questions are graded; unknown ids are ignored.
      const results = link.quiz.questions.map((q) => ({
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
      return successResponse({ data });
    });
  }
}
