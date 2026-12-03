import { CreateBlogCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateBlogCategoryDto extends createZodDto(
  CreateBlogCategorySchema,
) {}
