import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { CreateBlogSubCategoryDto } from './dto/create-blog-sub-category.dto';
import { FilterBlogSubCategoryDto } from './dto/filter-blog-sub-category.dto';
import { UpdateBlogSubCategoryDto } from './dto/update-blog-sub-category.dto';

const subCategoryInclude = {
  category: { select: { id: true, name: true } },
  _count: { select: { blogs: true } },
} as const;

@Injectable()
export class BlogSubCategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateBlogSubCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogSubCategory.create({
        data,
        include: subCategoryInclude,
      });
      return successResponse({ data: res });
    });
  }

  async findAll({ categoryId }: FilterBlogSubCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogSubCategory.findMany({
        where: categoryId ? { categoryId } : undefined,
        orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
        include: subCategoryInclude,
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogSubCategory.findUnique({
        where: { id },
        include: subCategoryInclude,
      });
      if (!res) throw new NotFoundException('Blog sub-category not found');
      return successResponse({ data: res });
    });
  }

  // Moving a sub-category to another category would leave its posts pointing
  // at a category the sub-category no longer belongs to, so move them too.
  async update(id: string, data: UpdateBlogSubCategoryDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.blogSubCategory.update({
          where: { id },
          data,
          include: subCategoryInclude,
        });
        if (data.categoryId) {
          await tx.blog.updateMany({
            where: { subCategoryId: id },
            data: { categoryId: data.categoryId },
          });
        }
        return updated;
      });
      return successResponse({ data: res });
    });
  }

  // Posts keep their parent category; their sub-category becomes null
  // (relation is SetNull).
  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.blogSubCategory.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
