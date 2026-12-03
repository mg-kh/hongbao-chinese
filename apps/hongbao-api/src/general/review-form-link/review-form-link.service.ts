import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import {
  CreateReviewFormLinkDto,
  UpdateReviewFormLinkDto,
} from './dto/review-form-link.dto';

const orderBy = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

@Injectable()
export class ReviewFormLinkService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateReviewFormLinkDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reviewFormLink.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.reviewFormLink.findMany({ orderBy });
      return successResponse({ data: res });
    });
  }

  /** Active links only, for public pages. */
  async findActive() {
    return withErrorHandling(async () => {
      const res = await this.prisma.reviewFormLink.findMany({
        where: { isActive: true },
        orderBy,
        select: { id: true, title: true, url: true, description: true },
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reviewFormLink.findUnique({
        where: { id },
      });
      if (!res) throw new NotFoundException('Review form link not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateReviewFormLinkDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reviewFormLink.update({
        where: { id },
        data,
      });
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reviewFormLink.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
