import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateBlogCategoryDto } from './dto/create-blog-category.dto';
import { UpdateBlogCategoryDto } from './dto/update-blog-category.dto';

const blogCountInclude = {
  _count: { select: { blogs: true, subCategories: true } },
} as const;

@Injectable()
export class BlogCategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateBlogCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogCategory.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogCategory.findMany({
        orderBy: { name: 'asc' },
        include: blogCountInclude,
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogCategory.findUnique({
        where: { id },
        include: blogCountInclude,
      });
      if (!res) throw new NotFoundException('Blog category not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateBlogCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogCategory.update({
        where: { id },
        data,
      });
      return successResponse({ data: res });
    });
  }

  // Posts are never deleted along with their category (relation is Restrict),
  // so give a clear message instead of a generic foreign-key error. Its
  // (then unused) sub-categories are removed with it (relation is Cascade).
  async remove(id: string) {
    return withErrorHandling(async () => {
      const blogCount = await this.prisma.blog.count({
        where: { categoryId: id },
      });
      if (blogCount > 0) {
        throw new ConflictException(
          `This category is used by ${blogCount} blog post(s). Move or delete them first.`,
        );
      }
      const res = await this.prisma.blogCategory.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
