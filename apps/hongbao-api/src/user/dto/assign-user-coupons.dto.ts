import { AssignUserCouponsSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class AssignUserCouponsDto extends createZodDto(
  AssignUserCouponsSchema,
) {}
