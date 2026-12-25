import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import selectFromResponse from '../utils/selectFromResponse';
import { DEFAULT_PAGE_LIMIT, paginated } from '../utils/paginated';
import { CreateVideoDto } from './dto/create-video.dto';
import { FilterVideoDto } from './dto/filter-video.dto';
import { UpdateVideoDto } from './dto/update-video.dto';

@Injectable()
export class VideoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateVideoDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.video.create({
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
    subLessonId,
    page,
    limit = DEFAULT_PAGE_LIMIT,
  }: FilterVideoDto) {
    return withErrorHandling(async () => {
      const where: Prisma.VideoWhereInput = {
        // One `subLesson` filter so the course and lesson filters combine.
        ...((courseId || lessonId) && {
          subLesson: {
            ...(lessonId && { lessonId }),
            ...(courseId && { lesson: { courseId } }),
          },
        }),
        ...(subLessonId && { subLessonId }),
      };
      const orderBy = { createdAt: 'asc' } as const;

      // Without `page` the full list is returned.
      if (!page) {
        const res = await this.prisma.video.findMany({ where, orderBy });
        return successResponse({ data: res });
      }

      const [res, total] = await this.prisma.$transaction([
        this.prisma.video.findMany({
          where,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.video.count({ where }),
      ]);
      return successResponse({
        data: paginated(res, total, page, limit),
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.video.findUnique({
        where: { id },
        include: {
          subLesson: {
            select: {
              ...selectFromResponse(['lessonId']),
              lesson: {
                select: selectFromResponse(['courseId']),
              },
            },
          },
        },
      });
      return successResponse({
        data: res,
      });
    });
  }

  async update(id: string, data: UpdateVideoDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.video.update({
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
      const res = await this.prisma.video.delete({
        where: { id },
      });
      return successResponse({
        data: res,
      });
    });
  }
}
