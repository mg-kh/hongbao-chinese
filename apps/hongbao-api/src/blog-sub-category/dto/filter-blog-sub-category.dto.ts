import { FilterBlogSubCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterBlogSubCategoryDto extends createZodDto(
  FilterBlogSubCategorySchema,
) {}
