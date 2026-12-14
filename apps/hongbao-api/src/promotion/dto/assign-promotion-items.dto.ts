import { AssignPromotionItemsSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class AssignPromotionItemsDto extends createZodDto(
  AssignPromotionItemsSchema,
) {}
