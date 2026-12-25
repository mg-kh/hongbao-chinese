import { EnrollSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class EnrollDto extends createZodDto(EnrollSchema) {}
