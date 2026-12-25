import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { FilterReelFeedDto } from './dto/filter-reel-feed.dto';
import { FilterReelListDto } from './dto/filter-reel-list.dto';

/** The most series the reels home page lists. */
const MAX_REEL_LIST = 100;

// Only published episodes of published reels are ever shown to learners.
const visibleEpisode = {
  published: true,
  season: { reel: { published: true } },
} satisfies Prisma.ReelEpisodeWhereInput;

const feedEpisodeSelect = {
  id: true,
  number: true,
  title: true,
  description: true,
  videoUrl: true,
  thumbnailUrl: true,
  duration: true,
  viewCount: true,
  createdAt: true,
  season: {
    select: {
      id: true,
      number: true,
      title: true,
      reel: {
        select: {
          id: true,
          title: true,
          coverImage: true,
          category: { select: { id: true, name: true } },
        },
      },
    },
  },
} satisfies Prisma.ReelEpisodeSelect;

@Injectable()
export class ClientReelService {
  constructor(private readonly prisma: PrismaService) {}

  /** Categories that have at least one published reel, for the category bar. */
  async findCategories() {
    return withErrorHandling(async () => {
      const res = await this.prisma.reelCategory.findMany({
        where: { reels: { some: { published: true } } },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true },
      });
      return successResponse({ data: res });
    });
  }

  /**
   * Published series with at least one published episode, newest first, for
   * the reels home page. Each carries its episode count, total views and the
   * first episode (to play from and, without a cover, to show).
   */
  async findReels({ categoryId }: FilterReelListDto) {
    return withErrorHandling(async () => {
      const reels = await this.prisma.reel.findMany({
        where: {
          published: true,
          ...(categoryId && { categoryId }),
          seasons: { some: { episodes: { some: { published: true } } } },
        },
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        take: MAX_REEL_LIST,
        select: {
          id: true,
          title: true,
          description: true,
          coverImage: true,
          publishedAt: true,
          category: { select: { id: true, name: true } },
          seasons: {
            orderBy: { number: 'asc' },
            select: {
              episodes: {
                where: { published: true },
                orderBy: { number: 'asc' },
                select: {
                  id: true,
                  videoUrl: true,
                  thumbnailUrl: true,
                  viewCount: true,
                },
              },
            },
          },
        },
      });

      const res = reels.map(({ seasons, ...reel }) => {
        const episodes = seasons.flatMap((s) => s.episodes);
        return {
          ...reel,
          seasonCount: seasons.filter((s) => s.episodes.length).length,
          episodeCount: episodes.length,
          viewCount: episodes.reduce((n, e) => n + e.viewCount, 0),
          firstEpisode: episodes[0]
            ? {
                id: episodes[0].id,
                videoUrl: episodes[0].videoUrl,
                thumbnailUrl: episodes[0].thumbnailUrl,
              }
            : null,
        };
      });
      return successResponse({ data: res });
    });
  }

  /**
   * One page of the vertical feed. A reel plays in order (season, then
   * episode); the general feed is newest first. `nextCursor` is null on the
   * last page.
   */
  async findFeed({
    categoryId,
    reelId,
    cursor,
    episodeId,
    limit,
  }: FilterReelFeedDto) {
    return withErrorHandling(async () => {
      const where: Prisma.ReelEpisodeWhereInput = {
        published: true,
        season: {
          reel: {
            published: true,
            ...(reelId && { id: reelId }),
            ...(categoryId && { categoryId }),
          },
        },
      };
      // Every order ends on a unique key, so cursors never skip or repeat.
      const orderBy: Prisma.ReelEpisodeOrderByWithRelationInput[] = reelId
        ? [{ season: { number: 'asc' } }, { number: 'asc' }]
        : [{ createdAt: 'desc' }, { id: 'desc' }];

      // `cursor` continues after the last episode seen; `episodeId` starts
      // at (and includes) the episode. A start episode outside the feed
      // falls back to the top instead of an empty page.
      let start: { id: string; skip: number } | undefined;
      if (cursor) {
        start = { id: cursor, skip: 1 };
      } else if (episodeId) {
        const inFeed = await this.prisma.reelEpisode.count({
          where: { ...where, id: episodeId },
        });
        if (inFeed) start = { id: episodeId, skip: 0 };
      }

      const rows = await this.prisma.reelEpisode.findMany({
        where,
        orderBy,
        select: feedEpisodeSelect,
        take: limit + 1,
        ...(start && { cursor: { id: start.id }, skip: start.skip }),
      });
      const items = rows.slice(0, limit);
      const nextCursor =
        rows.length > limit ? (items[items.length - 1]?.id ?? null) : null;

      return successResponse({ data: { items, nextCursor } });
    });
  }

  /** A published reel with its seasons and published episodes. */
  async findReel(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.reel.findFirst({
        where: { id, published: true },
        select: {
          id: true,
          title: true,
          description: true,
          coverImage: true,
          publishedAt: true,
          category: { select: { id: true, name: true } },
          seasons: {
            orderBy: { number: 'asc' },
            where: { episodes: { some: { published: true } } },
            select: {
              id: true,
              number: true,
              title: true,
              episodes: {
                where: { published: true },
                orderBy: { number: 'asc' },
                select: {
                  id: true,
                  number: true,
                  title: true,
                  // Lets the list fall back to a YouTube link's own thumbnail.
                  videoUrl: true,
                  thumbnailUrl: true,
                  duration: true,
                  viewCount: true,
                },
              },
            },
          },
        },
      });
      if (!res) throw new NotFoundException('Reel not found');
      return successResponse({ data: res });
    });
  }

  /** Counts one play. Unknown or hidden episodes are a 404. */
  async addView(id: string) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.reelEpisode.updateMany({
        where: { ...visibleEpisode, id },
        data: { viewCount: { increment: 1 } },
      });
      if (!count) throw new NotFoundException('Episode not found');
      return successResponse({ data: { id } });
    });
  }
}
