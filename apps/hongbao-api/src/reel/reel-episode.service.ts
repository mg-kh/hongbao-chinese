import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateReelEpisodeDto } from './dto/create-reel-episode.dto';
import { UpdateReelEpisodeDto } from './dto/update-reel-episode.dto';

@Injectable()
export class ReelEpisodeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateReelEpisodeDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelEpisode.create({ data });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelEpisode.findUnique({ where: { id } });
      if (!res) throw new NotFoundException('Episode not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateReelEpisodeDto) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.reelEpisode.findUnique({
        where: { id },
        select: {
          videoUrl: true,
          thumbnailUrl: true,
          seasonId: true,
          season: { select: { reelId: true } },
        },
      });
      if (!existing) throw new NotFoundException('Episode not found');

      // An episode may only move between seasons of its own reel.
      if (data.seasonId && data.seasonId !== existing.seasonId) {
        const target = await this.prisma.reelSeason.findUnique({
          where: { id: data.seasonId },
          select: { reelId: true },
        });
        if (!target) throw new BadRequestException('Season not found');
        if (target.reelId !== existing.season.reelId) {
          throw new BadRequestException(
            'An episode can only move to another season of the same reel',
          );
        }
      }

      const res = await this.prisma.reelEpisode.update({
        where: { id },
        data,
      });

      // Replaced or removed files are dropped from R2.
      const stale = [
        data.videoUrl !== undefined && existing.videoUrl !== res.videoUrl
          ? existing.videoUrl
          : null,
        data.thumbnailUrl !== undefined &&
        existing.thumbnailUrl !== res.thumbnailUrl
          ? existing.thumbnailUrl
          : null,
      ];
      await Promise.all(
        stale.map((url) => this.r2Service.deleteByPublicUrl(url)),
      );
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelEpisode.delete({ where: { id } });
      await Promise.all(
        [res.videoUrl, res.thumbnailUrl].map((url) =>
          this.r2Service.deleteByPublicUrl(url),
        ),
      );
      return successResponse({ data: res });
    });
  }
}
