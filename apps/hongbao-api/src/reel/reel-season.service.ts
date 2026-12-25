import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateReelSeasonDto } from './dto/create-reel-season.dto';
import { UpdateReelSeasonDto } from './dto/update-reel-season.dto';

@Injectable()
export class ReelSeasonService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateReelSeasonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelSeason.create({ data });
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateReelSeasonDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelSeason.update({
        where: { id },
        data,
      });
      return successResponse({ data: res });
    });
  }

  // Episodes go with the season (cascade); their files are then removed
  // from R2, best effort.
  async remove(id: string) {
    return withErrorHandling(async () => {
      const episodes = await this.prisma.reelEpisode.findMany({
        where: { seasonId: id },
        select: { videoUrl: true, thumbnailUrl: true },
      });
      const res = await this.prisma.reelSeason.delete({ where: { id } });
      await Promise.all(
        episodes
          .flatMap((e) => [e.videoUrl, e.thumbnailUrl])
          .map((url) => this.r2Service.deleteByPublicUrl(url)),
      );
      return successResponse({ data: res });
    });
  }
}
