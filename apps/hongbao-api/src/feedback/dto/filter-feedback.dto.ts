import { PaginationQuerySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterFeedbackDto extends createZodDto(PaginationQuerySchema) {}
