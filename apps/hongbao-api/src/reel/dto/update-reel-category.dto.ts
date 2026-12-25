import { UpdateReelCategorySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateReelCategoryDto extends createZodDto(
  UpdateReelCategorySchema,
) {}
