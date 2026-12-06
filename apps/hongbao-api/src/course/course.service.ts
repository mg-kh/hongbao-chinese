import selectFromResponse from '@/utils/selectFromResponse';
import { Injectable, NotFoundException } from '@nestjs/common';
import { map, omit } from 'lodash';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CourseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateCourseDto, userId: string) {
    return withErrorHandling(async () => {
      const course = await this.prisma.course.create({
        data: {
          ...data,
          userId,
        },
      });
      return successResponse({
        data: course,
      });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.course.findMany({
        include: {
          category: {
            select: { id: true, name: true },
          },
          quizzes: {
            select: {
              quiz: {
                select: {
                  ...selectFromResponse(['id', 'title', 'description']),
                },
              },
            },
          },
          _count: {
            select: {
              quizzes: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      const data = map(res, (course) => ({
        ...omit(course, ['_count']),
        quizzes: map(course?.quizzes, (q) => q.quiz),
        quizzesCount: course?._count?.quizzes,
      }));
      return successResponse({
        data,
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const data = await this.prisma.course.findUnique({
        where: {
          id,
        },
        include: {
          category: {
            select: { id: true, name: true },
          },
        },
      });
      return successResponse({
        data,
      });
    });
  }

  async update(id: string, data: UpdateCourseDto, userId: string) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.course.findUnique({
        where: { id },
        select: { imageUrl: true },
      });
      if (!existing) throw new NotFoundException('Course not found');

      const res = await this.prisma.course.update({
        where: { id },
        data: {
          ...data,
          userId,
        },
      });

      // The image was replaced or removed: drop the old file from R2.
      if (
        data.imageUrl !== undefined &&
        existing.imageUrl &&
        existing.imageUrl !== res.imageUrl
      ) {
        await this.r2Service.deleteByPublicUrl(existing.imageUrl);
      }
      return successResponse({
        data: res,
      });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.course.delete({
        where: { id },
      });
      await this.r2Service.deleteByPublicUrl(res.imageUrl);
      return successResponse({
        data: res,
      });
    });
  }
}
