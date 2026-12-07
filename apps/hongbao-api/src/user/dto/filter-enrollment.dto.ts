import { FilterDashboardEnrollmentSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterEnrollmentDto extends createZodDto(
  FilterDashboardEnrollmentSchema,
) {}
