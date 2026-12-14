import { PromoCodeToMockTestSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { PromoCodeToMockTestSchema };

export class PromoCodeToMockTestDto extends createZodDto(
  PromoCodeToMockTestSchema,
) {}
