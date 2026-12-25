import { FilterLibrarySchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class FilterLibraryDto extends createZodDto(FilterLibrarySchema) {}
