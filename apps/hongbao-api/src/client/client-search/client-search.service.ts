import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { GlobalSearchDto } from './dto/global-search.dto';

const categorySelect = { select: { name: true } } as const;

/**
 * Case-insensitive substring match on one column. Prisma passes `contains`
 * straight into ILIKE, so `%`/`_` are escaped to be matched literally.
 */
const like = (q: string) =>
  ({
    contains: q.replace(/[\\%_]/g, '\\$&'),
    mode: Prisma.QueryMode.insensitive,
  }) as const;

@Injectable()
export class ClientSearchService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * One round trip for the navbar spotlight. Each group is capped at `limit`
   * and only published items are returned. Products also match on their
   * category name, so typing "HSK 2" lists everything in that level.
   */
  async search({ q, limit }: GlobalSearchDto) {
    return withErrorHandling(async () => {
      const take = limit;
      // Shared by course, mock test and flashcard (all have these columns).
      const productMatch = [
        { description: like(q) },
        { category: { name: like(q) } },
      ];

      const [courses, mockTests, flashcards, blogs] = await Promise.all([
        this.prisma.course.findMany({
          where: { published: true, OR: [{ title: like(q) }, ...productMatch] },
          orderBy: { createdAt: 'desc' },
          take,
          select: {
            id: true,
            title: true,
            description: true,
            imageUrl: true,
            category: categorySelect,
          },
        }),
        this.prisma.mockTest.findMany({
          where: { published: true, OR: [{ title: like(q) }, ...productMatch] },
          orderBy: { createdAt: 'desc' },
          take,
          select: {
            id: true,
            title: true,
            description: true,
            imageUrl: true,
            category: categorySelect,
          },
        }),
        this.prisma.flashcard.findMany({
          where: { published: true, OR: [{ name: like(q) }, ...productMatch] },
          orderBy: { createdAt: 'desc' },
          take,
          select: {
            id: true,
            name: true,
            description: true,
            imageUrl: true,
            category: categorySelect,
          },
        }),
        this.prisma.blog.findMany({
          where: {
            published: true,
            OR: [
              { title: like(q) },
              { excerpt: like(q) },
              { category: { name: like(q) } },
              { subCategory: { name: like(q) } },
            ],
          },
          orderBy: { publishedAt: 'desc' },
          take,
          select: {
            id: true,
            slug: true,
            title: true,
            excerpt: true,
            coverImage: true,
            category: categorySelect,
          },
        }),
      ]);

      return successResponse({
        data: {
          courses: courses.map(({ category, ...c }) => ({
            ...c,
            categoryName: category?.name ?? null,
          })),
          mockTests: mockTests.map(({ category, ...m }) => ({
            ...m,
            categoryName: category?.name ?? null,
          })),
          flashcards: flashcards.map(({ name, category, ...f }) => ({
            ...f,
            title: name,
            categoryName: category?.name ?? null,
          })),
          blogs: blogs.map(({ excerpt, coverImage, category, ...b }) => ({
            ...b,
            description: excerpt,
            imageUrl: coverImage,
            categoryName: category?.name ?? null,
          })),
        },
      });
    });
  }
}
