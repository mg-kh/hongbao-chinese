import { UpdatePromotionSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdatePromotionDto extends createZodDto(UpdatePromotionSchema) {}
