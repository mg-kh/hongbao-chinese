import { CreateClientPurchaseSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';
import { type z } from 'zod';

export { CreateClientPurchaseSchema };

export class CreateClientPurchaseDto extends createZodDto(
  CreateClientPurchaseSchema,
) {}

/**
 * Same shape as CreateClientPurchaseDto, as a plain type. Use it for a param
 * validated by its own pipe: a DTO class there makes the global
 * ZodValidationPipe validate the raw value first.
 */
export type CreateClientPurchaseData = z.output<
  typeof CreateClientPurchaseSchema
>;
