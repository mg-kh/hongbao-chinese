import { UseClientPromoCodeSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { UseClientPromoCodeSchema };

export class UseClientPromoCodeDto extends createZodDto(
  UseClientPromoCodeSchema,
) {}
