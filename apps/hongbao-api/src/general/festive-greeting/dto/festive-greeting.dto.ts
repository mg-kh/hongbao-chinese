import {
  CreateFestiveGreetingSchema,
  UpdateFestiveGreetingSchema,
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateFestiveGreetingDto extends createZodDto(
  CreateFestiveGreetingSchema,
) {}

export class UpdateFestiveGreetingDto extends createZodDto(
  UpdateFestiveGreetingSchema,
) {}
