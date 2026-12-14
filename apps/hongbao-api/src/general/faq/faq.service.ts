import { Injectable, NotFoundException } from '@nestjs/common';
import type { FaqLocale } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { CreateFaqDto, UpdateFaqDto } from './dto/faq.dto';

const orderBy = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

@Injectable()
export class FaqService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateFaqDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.faq.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.faq.findMany({ orderBy });
      return successResponse({ data: res });
    });
  }

  /**
   * Active questions in one site locale, for the public home page. A blank
   * Myanmar translation falls back to the English text.
   */
  async findActive(locale: FaqLocale) {
    return withErrorHandling(async () => {
      const rows = await this.prisma.faq.findMany({
        where: { isActive: true },
        orderBy,
        select: {
          id: true,
          questionEn: true,
          answerEn: true,
          questionMm: true,
          answerMm: true,
        },
      });
      const res = rows.map((r) => {
        const useMm = locale === 'mm' && !!r.questionMm && !!r.answerMm;
        return {
          id: r.id,
          question: (useMm && r.questionMm) || r.questionEn,
          answer: (useMm && r.answerMm) || r.answerEn,
        };
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.faq.findUnique({ where: { id } });
      if (!res) throw new NotFoundException('FAQ not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateFaqDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.faq.update({ where: { id }, data });
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.faq.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
