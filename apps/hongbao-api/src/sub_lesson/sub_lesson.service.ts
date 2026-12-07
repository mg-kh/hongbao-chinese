import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { map, omit } from 'lodash';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import selectFromResponse from '../utils/selectFromResponse';
import { DEFAULT_PAGE_LIMIT, paginated } from '../utils/paginated';
import { CreateSubLessonDto } from './dto/create-sub_lesson.dto';
import { FilterSubLessonDto } from './dto/filter-sub_lesson.dto';
import { UpdateSubLessonDto } from './dto/update-sub_lesson.dto';

@Injectable()
export class SubLessonService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSubLessonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.subLesson.create({
        data: {
          ...data,
        },
      });
      return successResponse({
        data: res,
      });
    });
  }

  async findAll({
    courseId,
    lessonId,
    page,
    limit = DEFAULT_PAGE_LIMIT,
  }: FilterSubLessonDto) {
    return withErrorHandling(async () => {
      const where: Prisma.SubLessonWhereInput = {
        ...(courseId && { lesson: { courseId } }),
        ...(lessonId && { lessonId }),
      };
      const findArgs = {
        where,
        orderBy: { createdAt: 'asc' },
        include: {
          lesson: {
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
      } satisfies Prisma.SubLessonFindManyArgs;

      const toSubLesson = (
        subLesson: Prisma.SubLessonGetPayload<{
          include: typeof findArgs.include;
        }>,
      ) => ({
        ...omit(subLesson, ['_count']),
        quizzes: map(subLesson?.quizzes, (q) => q.quiz),
        quizzesCount: subLesson?._count?.quizzes,
      });

      // Without `page` the full list is returned (dropdowns rely on it).
      if (!page) {
        const res = await this.prisma.subLesson.findMany(findArgs);
        return successResponse({ data: map(res, toSubLesson) });
      }

      const [res, total] = await this.prisma.$transaction([
        this.prisma.subLesson.findMany({
          ...findArgs,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.subLesson.count({ where }),
      ]);
      return successResponse({
        data: paginated(map(res, toSubLesson), total, page, limit),
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.subLesson.findUnique({
        where: { id },
        include: {
          lesson: {
            select: selectFromResponse(['courseId']),
          },
        },
      });
      return successResponse({
        data: res,
      });
    });
  }

  async update(id: string, data: UpdateSubLessonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.subLesson.update({
        where: { id },
        data,
      });
      return successResponse({
        data: res,
      });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.subLesson.delete({
        where: { id },
      });
      return successResponse({
        data: res,
      });
    });
  }
}
