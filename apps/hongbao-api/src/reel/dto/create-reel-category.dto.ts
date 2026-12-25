import { CreateReelCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateReelCategoryDto extends createZodDto(
  CreateReelCategorySchema,
) {}
