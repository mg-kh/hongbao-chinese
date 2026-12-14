import { AssignUserPromoCodesSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class AssignUserPromoCodesDto extends createZodDto(
  AssignUserPromoCodesSchema,
) {}
