import selectFromResponse from '@/utils/selectFromResponse';
import { Injectable, NotFoundException } from '@nestjs/common';
import { difference, map, omit } from 'lodash';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

type TResourceInput = NonNullable<CreateCourseDto['resources']>;

const toResourceRows = (resources: TResourceInput) =>
  map(resources, (r, i) => ({
    title: r.title,
    fileUrl: r.fileUrl,
    fileName: r.fileName ?? null,
    sortOrder: i,
  }));

const resourcesInclude = {
  resources: {
    select: { id: true, title: true, fileUrl: true, fileName: true },
    orderBy: { sortOrder: 'asc' as const },
  },
};

@Injectable()
export class CourseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateCourseDto, userId: string) {
    return withErrorHandling(async () => {
      const { resources, ...courseData } = data;
      const course = await this.prisma.course.create({
        data: {
          ...courseData,
          userId,
          ...(resources?.length && {
            resources: { create: toResourceRows(resources) },
          }),
        },
        include: resourcesInclude,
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
          createdAt: 'asc',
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
          ...resourcesInclude,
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
        select: { imageUrl: true, resources: { select: { fileUrl: true } } },
      });
      if (!existing) throw new NotFoundException('Course not found');

      const { resources, ...courseData } = data;
      const res = await this.prisma.course.update({
        where: { id },
        data: {
          ...courseData,
          userId,
          // Resources sent with the request replace the saved list.
          ...(resources !== undefined && {
            resources: {
              deleteMany: {},
              create: toResourceRows(resources),
            },
          }),
        },
        include: resourcesInclude,
      });

      // Files of resources removed from the course: drop them from R2.
      if (resources !== undefined) {
        const removedUrls = difference(
          map(existing.resources, 'fileUrl'),
          map(res.resources, 'fileUrl'),
        );
        await Promise.all(
          map(removedUrls, (url) => this.r2Service.deleteByPublicUrl(url)),
        );
      }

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
        include: { resources: { select: { fileUrl: true } } },
      });
      await Promise.all([
        this.r2Service.deleteByPublicUrl(res.imageUrl),
        ...map(res.resources, (r) =>
          this.r2Service.deleteByPublicUrl(r.fileUrl),
        ),
      ]);
      return successResponse({
        data: res,
      });
    });
  }
}
