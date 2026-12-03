import { FilterDashboardUserSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterUserDto extends createZodDto(FilterDashboardUserSchema) {}
