import { UpdateMeSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateMeDto extends createZodDto(UpdateMeSchema) {}
