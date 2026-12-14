import { PromoCodeToCourseSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { PromoCodeToCourseSchema };

export class PromoCodeToCourseDto extends createZodDto(
  PromoCodeToCourseSchema,
) {}
