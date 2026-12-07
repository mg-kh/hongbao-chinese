import {
  CreateDailyLessonSchema,
  FilterDailyLessonSchema,
  RandomDailyLessonQuerySchema,
  UpdateDailyLessonSchema,
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateDailyLessonDto extends createZodDto(
  CreateDailyLessonSchema,
) {}

export class UpdateDailyLessonDto extends createZodDto(
  UpdateDailyLessonSchema,
) {}

export class RandomDailyLessonQueryDto extends createZodDto(
  RandomDailyLessonQuerySchema,
) {}

export class FilterDailyLessonDto extends createZodDto(
  FilterDailyLessonSchema,
) {}
