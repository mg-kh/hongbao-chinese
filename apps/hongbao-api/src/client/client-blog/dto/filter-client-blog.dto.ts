import { FilterBlogSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterClientBlogDto extends createZodDto(FilterBlogSchema) {}
