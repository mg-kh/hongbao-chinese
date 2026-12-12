import { RemoveNotificationTokenSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class RemoveNotificationTokenDto extends createZodDto(
  RemoveNotificationTokenSchema,
) {}
