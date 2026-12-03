import { CouponToFlashcardSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { CouponToFlashcardSchema };

export class CouponToFlashcardDto extends createZodDto(
  CouponToFlashcardSchema,
) {}
