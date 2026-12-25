import { FilterDashboardReelSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterReelDto extends createZodDto(FilterDashboardReelSchema) {}
