import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CouponToCourseDto } from './dto/coupon-to-course.dto';
import { CouponToFlashcardDto } from './dto/coupon-to-flashcard.dto';
import { CouponToMockTestDto } from './dto/coupon-to-mock-test.dto';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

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
} satisfies Prisma.CouponInclude;

type CouponWithProducts = Prisma.CouponGetPayload<{
  include: typeof productsInclude;
}>;

/** Flattens the join rows into plain `courses` / `mockTests` / `flashcards` lists. */
const flattenProducts = <T extends CouponWithProducts>({
  courses,
  mockTests,
  flashcards,
  ...coupon
}: T) => ({
  ...coupon,
  courses: courses.map((c) => c.course),
  mockTests: mockTests.map((m) => m.mockTest),
  flashcards: flashcards.map((f) => f.flashcard),
});

@Injectable()
export class CouponService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCouponDto) {
    return withErrorHandling(async () => {
      const { courseIds, mockTestIds, flashcardIds, ...coupon } = data;
      const res = await this.prisma.coupon.create({
        data: {
          ...coupon,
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
      const res = await this.prisma.coupon.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          ...productsInclude,
          _count: { select: { redemptions: true } },
        },
      });
      const data = res.map(({ _count, ...coupon }) => ({
        ...flattenProducts(coupon),
        redemptionCount: _count.redemptions,
      }));
      return successResponse({ data });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const coupon = await this.prisma.coupon.findUnique({
        where: { id },
        include: {
          ...productsInclude,
          _count: { select: { redemptions: true } },
        },
      });
      if (!coupon) throw new NotFoundException('Coupon not found');

      const { _count, ...rest } = coupon;
      return successResponse({
        data: {
          ...flattenProducts(rest),
          redemptionCount: _count.redemptions,
        },
      });
    });
  }

  async update(id: string, data: UpdateCouponDto) {
    return withErrorHandling(async () => {
      const { courseIds, mockTestIds, flashcardIds, ...coupon } = data;
      const res = await this.prisma.coupon.update({
        where: { id },
        data: {
          ...coupon,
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
      const res = await this.prisma.coupon.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }

  async addCourse(data: CouponToCourseDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.couponCourse.create({ data });
      return successResponse({ data: res });
    });
  }

  async removeCourse(data: CouponToCourseDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.couponCourse.delete({
        where: { couponId_courseId: data },
      });
      return successResponse({ data: res });
    });
  }

  async addMockTest(data: CouponToMockTestDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.couponMockTest.create({ data });
      return successResponse({ data: res });
    });
  }

  async removeMockTest(data: CouponToMockTestDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.couponMockTest.delete({
        where: { couponId_mockTestId: data },
      });
      return successResponse({ data: res });
    });
  }

  async addFlashcard(data: CouponToFlashcardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.couponFlashcard.create({ data });
      return successResponse({ data: res });
    });
  }

  async removeFlashcard(data: CouponToFlashcardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.couponFlashcard.delete({
        where: { couponId_flashcardId: data },
      });
      return successResponse({ data: res });
    });
  }
}
