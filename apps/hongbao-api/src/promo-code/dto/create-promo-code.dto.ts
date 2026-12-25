import { CreatePromoCodeSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { CreatePromoCodeSchema };

export class CreatePromoCodeDto extends createZodDto(CreatePromoCodeSchema) {}
