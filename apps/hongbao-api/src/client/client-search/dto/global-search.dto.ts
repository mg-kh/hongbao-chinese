import { GlobalSearchSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class GlobalSearchDto extends createZodDto(GlobalSearchSchema) {}
