import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateReelDto } from './dto/create-reel.dto';
import { FilterReelDto } from './dto/filter-reel.dto';
import { UpdateReelDto } from './dto/update-reel.dto';

const categorySelect = { select: { id: true, name: true } } as const;

const reelListInclude = {
  category: categorySelect,
  seasons: {
    orderBy: { number: 'asc' },
    select: { id: true, number: true, _count: { select: { episodes: true } } },
  },
} satisfies Prisma.ReelInclude;

// The detail page manages seasons and episodes in one screen.
const reelDetailInclude = {
  category: categorySelect,
  seasons: {
    orderBy: { number: 'asc' },
    include: { episodes: { orderBy: { number: 'asc' } } },
  },
} satisfies Prisma.ReelInclude;

@Injectable()
export class ReelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create({ published, ...data }: CreateReelDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reel.create({
        data: {
          ...data,
          published,
          publishedAt: published ? new Date() : null,
        },
        include: reelDetailInclude,
      });
      return successResponse({ data: res });
    });
  }

  async findAll({ categoryId }: FilterReelDto) {
    return withErrorHandling(async () => {
      const reels = await this.prisma.reel.findMany({
        where: categoryId ? { categoryId } : undefined,
        orderBy: { createdAt: 'desc' },
        include: reelListInclude,
      });
      const res = reels.map(({ seasons, ...reel }) => ({
        ...reel,
        seasonCount: seasons.length,
        episodeCount: seasons.reduce((n, s) => n + s._count.episodes, 0),
      }));
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reel.findUnique({
        where: { id },
        include: reelDetailInclude,
      });
      if (!res) throw new NotFoundException('Reel not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateReelDto) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.reel.findUnique({
        where: { id },
        select: { publishedAt: true, coverImage: true },
      });
      if (!existing) throw new NotFoundException('Reel not found');

      const res = await this.prisma.reel.update({
        where: { id },
        data: {
          ...data,
          // Stamp the first publish only, so re-publishing keeps the date.
          ...(data.published &&
            !existing.publishedAt && { publishedAt: new Date() }),
        },
        include: reelDetailInclude,
      });

      if (
        data.coverImage !== undefined &&
        existing.coverImage &&
        existing.coverImage !== res.coverImage
      ) {
        await this.r2Service.deleteByPublicUrl(existing.coverImage);
      }
      return successResponse({ data: res });
    });
  }

  // Seasons and episodes go with the reel (cascade); their files are then
  // removed from R2, best effort.
  async remove(id: string) {
    return withErrorHandling(async () => {
      const episodes = await this.prisma.reelEpisode.findMany({
        where: { season: { reelId: id } },
        select: { videoUrl: true, thumbnailUrl: true },
      });
      const res = await this.prisma.reel.delete({ where: { id } });
      await Promise.all(
        [
          res.coverImage,
          ...episodes.flatMap((e) => [e.videoUrl, e.thumbnailUrl]),
        ].map((url) => this.r2Service.deleteByPublicUrl(url)),
      );
      return successResponse({ data: res });
    });
  }
}
