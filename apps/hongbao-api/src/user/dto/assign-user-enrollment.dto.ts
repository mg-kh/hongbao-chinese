import { AssignUserEnrollmentSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class AssignUserEnrollmentDto extends createZodDto(
  AssignUserEnrollmentSchema,
) {}
