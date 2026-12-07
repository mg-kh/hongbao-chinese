import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { FilterLessonDto } from './dto/filter-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import selectFromResponse from '@/utils/selectFromResponse';
import { map, omit } from 'lodash';
import { Prisma } from '@prisma/client';
import { DEFAULT_PAGE_LIMIT, paginated } from '../utils/paginated';

@Injectable()
export class LessonService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateLessonDto) {
    return withErrorHandling(async () => {
      const lesson = await this.prisma.lesson.create({
        data: {
          ...data,
        },
      });
      return successResponse({
        data: lesson,
      });
    });
  }

  async findAll({
    courseId,
    page,
    limit = DEFAULT_PAGE_LIMIT,
  }: FilterLessonDto) {
    return withErrorHandling(async () => {
      const where: Prisma.LessonWhereInput = {
        ...(courseId && { courseId }),
      };
      const findArgs = {
        where,
        orderBy: { createdAt: 'asc' },
        include: {
          course: {
            select: {
              title: true,
            },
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
      } satisfies Prisma.LessonFindManyArgs;

      const toLesson = (
        lesson: Prisma.LessonGetPayload<{ include: typeof findArgs.include }>,
      ) => ({
        ...omit(lesson, ['_count']),
        quizzes: map(lesson?.quizzes, (q) => q.quiz),
        quizzesCount: lesson?._count?.quizzes,
      });

      // Without `page` the full list is returned (dropdowns rely on it).
      if (!page) {
        const res = await this.prisma.lesson.findMany(findArgs);
        return successResponse({ data: map(res, toLesson) });
      }

      const [res, total] = await this.prisma.$transaction([
        this.prisma.lesson.findMany({
          ...findArgs,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.lesson.count({ where }),
      ]);
      return successResponse({
        data: paginated(map(res, toLesson), total, page, limit),
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const data = await this.prisma.lesson.findUnique({
        where: {
          id,
        },
      });
      return successResponse({
        data,
      });
    });
  }

  async update(id: string, data: UpdateLessonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.lesson.update({
        where: { id },
        data: {
          ...data,
        },
      });
      return successResponse({
        data: res,
      });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.lesson.delete({
        where: { id },
      });
      return successResponse({
        data: res,
      });
    });
  }
}
