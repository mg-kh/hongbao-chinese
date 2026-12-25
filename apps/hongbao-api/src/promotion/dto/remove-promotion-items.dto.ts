import { RemovePromotionItemsSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class RemovePromotionItemsDto extends createZodDto(
  RemovePromotionItemsSchema,
) {}
