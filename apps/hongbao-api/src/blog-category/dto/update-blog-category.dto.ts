import { UpdateBlogCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateBlogCategoryDto extends createZodDto(
  UpdateBlogCategorySchema,
) {}
