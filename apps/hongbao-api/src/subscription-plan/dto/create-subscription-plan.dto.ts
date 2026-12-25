import { CreateSubscriptionPlanSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateSubscriptionPlanDto extends createZodDto(
  CreateSubscriptionPlanSchema,
) {}
