import { UpdateSubscriptionPlanSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateSubscriptionPlanDto extends createZodDto(
  UpdateSubscriptionPlanSchema,
) {}
