import { Injectable, NotFoundException } from '@nestjs/common';
import { sumBy } from 'lodash';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { CreateQuizDto } from '../quiz/dto/create-quiz.dto';
import { UpdateQuizDto } from '../quiz/dto/update-quiz.dto';
import { successResponse } from '../utils/response';
import selectFromResponse from '../utils/selectFromResponse';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateMockTestDto } from './dto/create-mock-test.dto';
import { UpdateMockTestDto } from './dto/update-mock-test.dto';

const categoryInclude = {
  category: { select: { id: true, name: true } },
} as const;

@Injectable()
export class MockTestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateMockTestDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.mockTest.create({
        data,
        include: categoryInclude,
      });
      return successResponse({ data: res });
    });
  }

  async findAll(categoryId?: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.mockTest.findMany({
        where: categoryId ? { categoryId } : undefined,
        orderBy: { createdAt: 'desc' },
        include: {
          ...categoryInclude,
          quizzes: {
            include: {
              quiz: { include: { _count: { select: { questions: true } } } },
            },
          },
        },
      });
      const data = res.map(({ quizzes, ...mockTest }) => ({
        ...mockTest,
        quizCount: quizzes.length,
        testCount: sumBy(quizzes, (q) => q.quiz._count.questions),
      }));
      return successResponse({ data });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const mockTest = await this.prisma.mockTest.findUnique({
        where: { id },
        include: {
          ...categoryInclude,
          quizzes: {
            orderBy: { quiz: { createdAt: 'asc' } },
            include: {
              quiz: {
                include: { questions: { orderBy: { createdAt: 'asc' } } },
              },
            },
          },
        },
      });
      if (!mockTest) throw new NotFoundException('Mock test not found');
      return successResponse({ data: mockTest });
    });
  }

  async update(id: string, data: UpdateMockTestDto) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.mockTest.findUnique({
        where: { id },
        select: { imageUrl: true },
      });
      if (!existing) throw new NotFoundException('Mock test not found');

      const res = await this.prisma.mockTest.update({
        where: { id },
        data,
        include: categoryInclude,
      });

      // The image was replaced or removed: drop the old file from R2.
      if (
        data.imageUrl !== undefined &&
        existing.imageUrl &&
        existing.imageUrl !== res.imageUrl
      ) {
        await this.r2Service.deleteByPublicUrl(existing.imageUrl);
      }
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.mockTest.delete({ where: { id } });
      await this.r2Service.deleteByPublicUrl(res.imageUrl);
      return successResponse({ data: res });
    });
  }

  async createQuiz(mockTestId: string, data: CreateQuizDto) {
    return withErrorHandling(async () => {
      const mockTest = await this.prisma.mockTest.findUnique({
        where: { id: mockTestId },
        select: { id: true },
      });
      if (!mockTest) throw new NotFoundException('Mock test not found');

      const quiz = await this.prisma.$transaction(async (tx) => {
        const createdQuiz = await tx.quiz.create({
          data: { ...data, isMockTest: true },
        });
        await tx.mockTestQuiz.create({
          data: { quizId: createdQuiz.id, mockTestId },
        });
        return createdQuiz;
      });

      return successResponse({ data: quiz });
    });
  }

  async getQuizzes(mockTestId: string) {
    return withErrorHandling(async () => {
      const mockTest = await this.prisma.mockTest.findUnique({
        where: { id: mockTestId },
        select: { id: true },
      });
      if (!mockTest) throw new NotFoundException('Mock test not found');

      const res = await this.prisma.mockTestQuiz.findMany({
        where: { mockTestId },
        orderBy: { quiz: { createdAt: 'asc' } },
        include: {
          quiz: {
            include: {
              _count: { select: { questions: true } },
              sections: {
                orderBy: { createdAt: 'asc' },
                select: {
                  ...selectFromResponse([
                    'id',
                    'title',
                    'description',
                    'timeLimit',
                    'audioUrl',
                  ]),
                  _count: { select: { questions: true } },
                },
              },
            },
          },
        },
      });
      const data = res.map(({ quiz: { _count, sections, ...quiz } }) => ({
        ...quiz,
        testCount: _count.questions,
        sections: sections.map(({ _count, ...section }) => ({
          ...section,
          questionCount: _count.questions,
        })),
      }));
      return successResponse({ data });
    });
  }

  private async assertQuizBelongsToMockTest(
    mockTestId: string,
    quizId: string,
  ) {
    const link = await this.prisma.mockTestQuiz.findUnique({
      where: { mockTestId_quizId: { mockTestId, quizId } },
    });
    if (!link) throw new NotFoundException('Quiz not found for this mock test');
  }

  async findOneQuiz(mockTestId: string, quizId: string) {
    return withErrorHandling(async () => {
      await this.assertQuizBelongsToMockTest(mockTestId, quizId);
      const quiz = await this.prisma.quiz.findUnique({
        where: { id: quizId },
        include: {
          sections: {
            orderBy: { createdAt: 'asc' },
            select: selectFromResponse([
              'id',
              'title',
              'timeLimit',
              'audioUrl',
            ]),
          },
          questions: { orderBy: { createdAt: 'asc' } },
        },
      });
      return successResponse({ data: quiz });
    });
  }

  async updateQuiz(mockTestId: string, quizId: string, data: UpdateQuizDto) {
    return withErrorHandling(async () => {
      await this.assertQuizBelongsToMockTest(mockTestId, quizId);
      const quiz = await this.prisma.quiz.update({
        where: { id: quizId },
        data,
      });
      return successResponse({ data: quiz });
    });
  }

  async removeQuiz(mockTestId: string, quizId: string) {
    return withErrorHandling(async () => {
      await this.assertQuizBelongsToMockTest(mockTestId, quizId);
      const quiz = await this.prisma.quiz.delete({ where: { id: quizId } });
      return successResponse({ data: quiz });
    });
  }
}
