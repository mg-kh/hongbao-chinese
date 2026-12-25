import { FilterReelFeedSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterReelFeedDto extends createZodDto(FilterReelFeedSchema) {}
