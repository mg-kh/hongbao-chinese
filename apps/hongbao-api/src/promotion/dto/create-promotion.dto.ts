import { CreatePromotionSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreatePromotionDto extends createZodDto(CreatePromotionSchema) {}
