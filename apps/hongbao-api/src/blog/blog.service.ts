import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { R2Service } from '../r2/r2.service';
import { firstImageUrl } from '@repo/shared';
import { estimateReadMinutes } from '../utils/readMinutes';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateBlogDto } from './dto/create-blog.dto';
import { FilterBlogDto } from './dto/filter-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

const authorSelect = {
  select: { id: true, name: true, imageUrl: true },
} as const;

const categorySelect = { select: { id: true, name: true } } as const;
const subCategorySelect = { select: { id: true, name: true } } as const;

// The list omits `content` - it can be large and the table never shows it.
const blogListSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  categoryId: true,
  category: categorySelect,
  subCategoryId: true,
  subCategory: subCategorySelect,
  coverImage: true,
  readMinutes: true,
  published: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  author: authorSelect,
} satisfies Prisma.BlogSelect;

@Injectable()
export class BlogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  // A post's sub-category must belong to its category.
  private async assertSubCategoryInCategory(
    subCategoryId: string,
    categoryId: string,
  ) {
    const sub = await this.prisma.blogSubCategory.findUnique({
      where: { id: subCategoryId },
      select: { categoryId: true },
    });
    if (!sub) throw new BadRequestException('Sub-category not found');
    if (sub.categoryId !== categoryId) {
      throw new BadRequestException(
        'Sub-category does not belong to the selected category',
      );
    }
  }

  async create(authorId: string, { published, ...data }: CreateBlogDto) {
    return withErrorHandling(async () => {
      if (data.subCategoryId) {
        await this.assertSubCategoryInCategory(
          data.subCategoryId,
          data.categoryId,
        );
      }
      const res = await this.prisma.blog.create({
        data: {
          ...data,
          published,
          publishedAt: published ? new Date() : null,
          readMinutes: estimateReadMinutes(data.content),
          coverImage: firstImageUrl(data.content),
          authorId,
        },
        include: {
          author: authorSelect,
          category: categorySelect,
          subCategory: subCategorySelect,
        },
      });
      return successResponse({ data: res });
    });
  }

  async findAll({
    categoryId,
    subCategoryId,
    start_date,
    end_date,
    page,
    limit,
  }: FilterBlogDto) {
    return withErrorHandling(async () => {
      const where: Prisma.BlogWhereInput = {
        ...(categoryId && { categoryId }),
        ...(subCategoryId && { subCategoryId }),
        ...((start_date || end_date) && {
          createdAt: {
            ...(start_date && {
              gte: new Date(`${start_date}T00:00:00.000Z`),
            }),
            ...(end_date && {
              lte: new Date(`${end_date}T23:59:59.999Z`),
            }),
          },
        }),
      };
      const [items, total] = await this.prisma.$transaction([
        this.prisma.blog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          select: blogListSelect,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.blog.count({ where }),
      ]);
      return successResponse({
        data: {
          items,
          page,
          limit,
          total,
          totalPage: Math.ceil(total / limit),
        },
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const blog = await this.prisma.blog.findUnique({
        where: { id },
        include: {
          author: authorSelect,
          category: categorySelect,
          subCategory: subCategorySelect,
        },
      });
      if (!blog) throw new NotFoundException('Blog not found');
      return successResponse({ data: blog });
    });
  }

  async update(id: string, data: UpdateBlogDto) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.blog.findUnique({
        where: { id },
        select: {
          publishedAt: true,
          audioUrl: true,
          categoryId: true,
          subCategoryId: true,
        },
      });
      if (!existing) throw new NotFoundException('Blog not found');

      const categoryId = data.categoryId ?? existing.categoryId;
      const categoryChanged = categoryId !== existing.categoryId;
      // Changing the category without picking a new sub-category drops the
      // old one, which belongs to the previous category.
      const subCategoryId =
        data.subCategoryId !== undefined
          ? data.subCategoryId
          : categoryChanged
            ? null
            : existing.subCategoryId;
      if (data.subCategoryId) {
        await this.assertSubCategoryInCategory(data.subCategoryId, categoryId);
      }

      const res = await this.prisma.blog.update({
        where: { id },
        data: {
          ...data,
          subCategoryId,
          ...(data.content !== undefined && {
            readMinutes: estimateReadMinutes(data.content),
            coverImage: firstImageUrl(data.content),
          }),
          // Stamp the first publish only, so re-publishing keeps the original date.
          ...(data.published &&
            !existing.publishedAt && { publishedAt: new Date() }),
        },
        include: {
          author: authorSelect,
          category: categorySelect,
          subCategory: subCategorySelect,
        },
      });

      // The audio was replaced or removed: drop the old file from R2.
      if (
        data.audioUrl !== undefined &&
        existing.audioUrl &&
        existing.audioUrl !== res.audioUrl
      ) {
        await this.r2Service.deleteByPublicUrl(existing.audioUrl);
      }
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blog.delete({ where: { id } });
      await this.r2Service.deleteByPublicUrl(res.audioUrl);
      return successResponse({ data: res });
    });
  }
}
