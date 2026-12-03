import { UpdateBlogSubCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateBlogSubCategoryDto extends createZodDto(
  UpdateBlogSubCategorySchema,
) {}
