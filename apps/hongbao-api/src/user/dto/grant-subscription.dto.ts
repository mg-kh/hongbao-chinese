import { GrantSubscriptionSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class GrantSubscriptionDto extends createZodDto(
  GrantSubscriptionSchema,
) {}
