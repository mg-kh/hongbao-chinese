import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { FilterClientBlogDto } from './dto/filter-client-blog.dto';

const RELATED_LIMIT = 3;

export const blogSummarySelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  categoryId: true,
  category: { select: { id: true, name: true } },
  subCategoryId: true,
  subCategory: { select: { id: true, name: true } },
  coverImage: true,
  // Cards show an "Audio" badge when a post has listening audio.
  audioUrl: true,
  readMinutes: true,
  publishedAt: true,
  updatedAt: true,
} satisfies Prisma.BlogSelect;

const publishedOrder = { publishedAt: 'desc' } as const;

@Injectable()
export class ClientBlogService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ categoryId, subCategoryId }: FilterClientBlogDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blog.findMany({
        where: {
          published: true,
          ...(categoryId ? { categoryId } : {}),
          ...(subCategoryId ? { subCategoryId } : {}),
        },
        orderBy: publishedOrder,
        select: blogSummarySelect,
      });
      return successResponse({ data: res });
    });
  }

  async findOne(slug: string) {
    return withErrorHandling(async () => {
      const blog = await this.prisma.blog.findFirst({
        where: { slug, published: true },
        select: { ...blogSummarySelect, content: true },
      });
      if (!blog) throw new NotFoundException('Blog not found');

      // Same category first, topped up with other posts so the rail is never
      // empty just because a category only has one post. Both lists are
      // fetched together (one round trip) and the top-up is trimmed here.
      const [sameCategory, others] = await Promise.all([
        this.prisma.blog.findMany({
          where: {
            published: true,
            categoryId: blog.categoryId,
            id: { not: blog.id },
          },
          orderBy: publishedOrder,
          take: RELATED_LIMIT,
          select: blogSummarySelect,
        }),
        this.prisma.blog.findMany({
          where: { published: true, categoryId: { not: blog.categoryId } },
          orderBy: publishedOrder,
          take: RELATED_LIMIT,
          select: blogSummarySelect,
        }),
      ]);
      const related = [...sameCategory, ...others].slice(0, RELATED_LIMIT);

      return successResponse({
        data: { ...blog, related },
      });
    });
  }
}
