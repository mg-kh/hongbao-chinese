import { GrantableProductQuerySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class GrantableProductQueryDto extends createZodDto(
  GrantableProductQuerySchema,
) {}
