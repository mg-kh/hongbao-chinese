import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import {
  CreateHowItWorksVideoDto,
  UpdateHowItWorksVideoDto,
} from './dto/how-it-works-video.dto';

const orderBy = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

@Injectable()
export class HowItWorksVideoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateHowItWorksVideoDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.howItWorksVideo.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.howItWorksVideo.findMany({ orderBy });
      return successResponse({ data: res });
    });
  }

  /**
   * Active videos only, for public pages. `homePage` narrows to the ones
   * flagged for the home page "Watch how Hong Bao works" section.
   */
  async findActive({ homePage }: { homePage?: boolean } = {}) {
    return withErrorHandling(async () => {
      const res = await this.prisma.howItWorksVideo.findMany({
        where: { isActive: true, ...(homePage && { showOnHomePage: true }) },
        orderBy,
        select: { id: true, title: true, url: true, description: true },
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.howItWorksVideo.findUnique({
        where: { id },
      });
      if (!res) throw new NotFoundException('How it works video not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateHowItWorksVideoDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.howItWorksVideo.update({
        where: { id },
        data,
      });
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.howItWorksVideo.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
