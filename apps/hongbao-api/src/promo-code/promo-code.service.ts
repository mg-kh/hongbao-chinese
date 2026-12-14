import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { PromoCodeToCourseDto } from './dto/promo-code-to-course.dto';
import { PromoCodeToFlashcardDto } from './dto/promo-code-to-flashcard.dto';
import { PromoCodeToMockTestDto } from './dto/promo-code-to-mock-test.dto';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';

const productsInclude = {
  courses: {
    select: { course: { select: { id: true, title: true } } },
  },
  mockTests: {
    select: { mockTest: { select: { id: true, title: true } } },
  },
  flashcards: {
    select: { flashcard: { select: { id: true, name: true } } },
  },
} satisfies Prisma.PromoCodeInclude;

type PromoCodeWithProducts = Prisma.PromoCodeGetPayload<{
  include: typeof productsInclude;
}>;

/** Flattens the join rows into plain `courses` / `mockTests` / `flashcards` lists. */
const flattenProducts = <T extends PromoCodeWithProducts>({
  courses,
  mockTests,
  flashcards,
  ...promoCode
}: T) => ({
  ...promoCode,
  courses: courses.map((c) => c.course),
  mockTests: mockTests.map((m) => m.mockTest),
  flashcards: flashcards.map((f) => f.flashcard),
});

@Injectable()
export class PromoCodeService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePromoCodeDto) {
    return withErrorHandling(async () => {
      const { courseIds, mockTestIds, flashcardIds, ...promoCode } = data;
      const res = await this.prisma.promoCode.create({
        data: {
          ...promoCode,
          courses: {
            create: courseIds.map((courseId) => ({ courseId })),
          },
          mockTests: {
            create: mockTestIds.map((mockTestId) => ({ mockTestId })),
          },
          flashcards: {
            create: flashcardIds.map((flashcardId) => ({ flashcardId })),
          },
        },
        include: productsInclude,
      });
      return successResponse({ data: flattenProducts(res) });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCode.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          ...productsInclude,
          _count: { select: { redemptions: true } },
        },
      });
      const data = res.map(({ _count, ...promoCode }) => ({
        ...flattenProducts(promoCode),
        redemptionCount: _count.redemptions,
      }));
      return successResponse({ data });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const promoCode = await this.prisma.promoCode.findUnique({
        where: { id },
        include: {
          ...productsInclude,
          _count: { select: { redemptions: true } },
        },
      });
      if (!promoCode) throw new NotFoundException('Promo code not found');

      const { _count, ...rest } = promoCode;
      return successResponse({
        data: {
          ...flattenProducts(rest),
          redemptionCount: _count.redemptions,
        },
      });
    });
  }

  async update(id: string, data: UpdatePromoCodeDto) {
    return withErrorHandling(async () => {
      const { courseIds, mockTestIds, flashcardIds, ...promoCode } = data;
      const res = await this.prisma.promoCode.update({
        where: { id },
        data: {
          ...promoCode,
          ...(courseIds && {
            courses: {
              deleteMany: {},
              create: courseIds.map((courseId) => ({ courseId })),
            },
          }),
          ...(mockTestIds && {
            mockTests: {
              deleteMany: {},
              create: mockTestIds.map((mockTestId) => ({ mockTestId })),
            },
          }),
          ...(flashcardIds && {
            flashcards: {
              deleteMany: {},
              create: flashcardIds.map((flashcardId) => ({ flashcardId })),
            },
          }),
        },
        include: productsInclude,
      });
      return successResponse({ data: flattenProducts(res) });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCode.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }

  async addCourse(data: PromoCodeToCourseDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCodeCourse.create({ data });
      return successResponse({ data: res });
    });
  }

  async removeCourse(data: PromoCodeToCourseDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCodeCourse.delete({
        where: { promoCodeId_courseId: data },
      });
      return successResponse({ data: res });
    });
  }

  async addMockTest(data: PromoCodeToMockTestDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCodeMockTest.create({ data });
      return successResponse({ data: res });
    });
  }

  async removeMockTest(data: PromoCodeToMockTestDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCodeMockTest.delete({
        where: { promoCodeId_mockTestId: data },
      });
      return successResponse({ data: res });
    });
  }

  async addFlashcard(data: PromoCodeToFlashcardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCodeFlashcard.create({ data });
      return successResponse({ data: res });
    });
  }

  async removeFlashcard(data: PromoCodeToFlashcardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.promoCodeFlashcard.delete({
        where: { promoCodeId_flashcardId: data },
      });
      return successResponse({ data: res });
    });
  }
}
