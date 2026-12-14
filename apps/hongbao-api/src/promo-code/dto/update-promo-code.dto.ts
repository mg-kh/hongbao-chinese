import { UpdatePromoCodeSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { UpdatePromoCodeSchema };

export class UpdatePromoCodeDto extends createZodDto(UpdatePromoCodeSchema) {}
