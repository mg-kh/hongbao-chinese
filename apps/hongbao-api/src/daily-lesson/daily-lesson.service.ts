import { Injectable, NotFoundException } from '@nestjs/common';
import { type Prisma } from '@prisma/client';
import { normalizeQuestion, type TQuestionData } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';
import { paginated } from '../utils/paginated';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import {
  CreateDailyLessonDto,
  FilterDailyLessonDto,
  UpdateDailyLessonDto,
} from './dto/daily-lesson.dto';

/** Question `data` is free-form JSON; anything but an object reads as empty. */
const asQuestionData = (data: Prisma.JsonValue): TQuestionData =>
  data && typeof data === 'object' && !Array.isArray(data) ? data : {};

@Injectable()
export class DailyLessonService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateDailyLessonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.dailyLesson.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll({ page, limit }: FilterDailyLessonDto) {
    return withErrorHandling(async () => {
      const [res, total] = await this.prisma.$transaction([
        this.prisma.dailyLesson.findMany({
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.dailyLesson.count(),
      ]);
      return successResponse({ data: paginated(res, total, page, limit) });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.dailyLesson.findUnique({ where: { id } });
      if (!res) throw new NotFoundException('Daily lesson not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateDailyLessonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.dailyLesson.update({
        where: { id },
        data,
      });
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.dailyLesson.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }

  /**
   * One active question picked at random for the home page, answer
   * included so the page grades it itself (a practice question - nothing is
   * at stake). `exclude` skips the one just shown (when there's another to pick).
   * Returns null while no question is active.
   */
  async findRandom(exclude?: string) {
    return withErrorHandling(async () => {
      const active = { isActive: true };
      const others = { ...active, ...(exclude && { id: { not: exclude } }) };
      // With a single active question, "another one" is that same question.
      const where = (await this.prisma.dailyLesson.count({ where: others }))
        ? others
        : active;
      const count = await this.prisma.dailyLesson.count({ where });
      if (!count) return successResponse({ data: null });

      const [pick] = await this.prisma.dailyLesson.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: Math.floor(Math.random() * count),
        take: 1,
        select: { id: true, type: true, title: true, data: true },
      });
      if (!pick) return successResponse({ data: null });

      const { data, ...rest } = pick;
      return successResponse({
        data: normalizeQuestion({ ...rest, data: asQuestionData(data) }),
      });
    });
  }
}
