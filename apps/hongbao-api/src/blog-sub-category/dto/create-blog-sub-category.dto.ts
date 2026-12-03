import { CreateBlogSubCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateBlogSubCategoryDto extends createZodDto(
  CreateBlogSubCategorySchema,
) {}
