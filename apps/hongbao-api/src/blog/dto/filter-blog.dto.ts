import { FilterDashboardBlogSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterBlogDto extends createZodDto(FilterDashboardBlogSchema) {}
