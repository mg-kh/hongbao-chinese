import { FilterPromotionSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterPromotionDto extends createZodDto(FilterPromotionSchema) {}
