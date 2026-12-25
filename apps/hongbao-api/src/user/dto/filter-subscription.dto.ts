import { FilterDashboardSubscriptionSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterSubscriptionDto extends createZodDto(
  FilterDashboardSubscriptionSchema,
) {}
