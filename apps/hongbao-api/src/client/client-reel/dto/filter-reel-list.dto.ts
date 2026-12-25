import { FilterReelListSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterReelListDto extends createZodDto(FilterReelListSchema) {}
