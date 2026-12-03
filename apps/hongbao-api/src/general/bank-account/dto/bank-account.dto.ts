import { CreateBankAccountSchema, UpdateBankAccountSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateBankAccountDto extends createZodDto(
  CreateBankAccountSchema,
) {}

export class UpdateBankAccountDto extends createZodDto(
  UpdateBankAccountSchema,
) {}
