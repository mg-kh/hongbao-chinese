import { PromoCodeToFlashcardSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { PromoCodeToFlashcardSchema };

export class PromoCodeToFlashcardDto extends createZodDto(
  PromoCodeToFlashcardSchema,
) {}
