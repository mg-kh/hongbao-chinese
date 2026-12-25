import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { blogSummarySelect } from './client-blog.service';

@Injectable()
export class ClientBlogBookmarkService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The reader's saved posts, newest bookmark first, as the same summaries
   * the public list returns. Posts unpublished since they were saved are
   * left out (the bookmark is kept in case the post comes back).
   */
  async findAll(userId: string) {
    return withErrorHandling(async () => {
      return successResponse({ data: await this.list(userId) });
    });
  }

  /** Saves a post; saving one already saved is a no-op. */
  async add(userId: string, blogId: string) {
    return withErrorHandling(async () => {
      const blog = await this.prisma.blog.findFirst({
        where: { id: blogId, published: true },
        select: { id: true },
      });
      if (!blog) throw new NotFoundException('Blog not found');

      await this.prisma.blogBookmark.upsert({
        where: { userId_blogId: { userId, blogId } },
        create: { userId, blogId },
        update: {},
      });
      return successResponse({ data: { blogId, bookmarked: true } });
    });
  }

  /** Removes a saved post; removing one not saved is a no-op. */
  async remove(userId: string, blogId: string) {
    return withErrorHandling(async () => {
      await this.prisma.blogBookmark.deleteMany({ where: { userId, blogId } });
      return successResponse({ data: { blogId, bookmarked: false } });
    });
  }

  /**
   * Merges bookmarks saved in the browser (before sign-in) into the account
   * and returns the full list. Ids that aren't published posts are skipped.
   */
  async sync(userId: string, blogIds: string[]) {
    return withErrorHandling(async () => {
      const unique = [...new Set(blogIds)];
      if (unique.length > 0) {
        const published = await this.prisma.blog.findMany({
          where: { id: { in: unique }, published: true },
          select: { id: true },
        });
        await this.prisma.blogBookmark.createMany({
          data: published.map((b) => ({ userId, blogId: b.id })),
          skipDuplicates: true,
        });
      }
      return successResponse({ data: await this.list(userId) });
    });
  }

  private async list(userId: string) {
    const rows = await this.prisma.blogBookmark.findMany({
      where: { userId, blog: { published: true } },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, blog: { select: blogSummarySelect } },
    });
    return rows.map((r) => ({ ...r.blog, bookmarkedAt: r.createdAt }));
  }
}
