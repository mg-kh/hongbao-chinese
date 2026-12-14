import { PromotableProductQuerySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class PromotableProductQueryDto extends createZodDto(
  PromotableProductQuerySchema,
) {}
