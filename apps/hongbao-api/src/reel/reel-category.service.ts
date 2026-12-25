import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateReelCategoryDto } from './dto/create-reel-category.dto';
import { UpdateReelCategoryDto } from './dto/update-reel-category.dto';

const reelCountInclude = { _count: { select: { reels: true } } } as const;

@Injectable()
export class ReelCategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateReelCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelCategory.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelCategory.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: reelCountInclude,
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelCategory.findUnique({
        where: { id },
        include: reelCountInclude,
      });
      if (!res) throw new NotFoundException('Reel category not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateReelCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelCategory.update({
        where: { id },
        data,
      });
      return successResponse({ data: res });
    });
  }

  // Reels are never deleted along with their category (relation is
  // Restrict), so give a clear message instead of a foreign-key error.
  async remove(id: string) {
    return withErrorHandling(async () => {
      const reelCount = await this.prisma.reel.count({
        where: { categoryId: id },
      });
      if (reelCount > 0) {
        throw new ConflictException(
          `This category is used by ${reelCount} reel(s). Move or delete them first.`,
        );
      }
      const res = await this.prisma.reelCategory.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
