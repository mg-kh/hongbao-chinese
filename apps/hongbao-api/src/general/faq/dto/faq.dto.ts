import {
  CreateFaqSchema,
  FaqLocaleParamSchema,
  UpdateFaqSchema,
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateFaqDto extends createZodDto(CreateFaqSchema) {}

export class UpdateFaqDto extends createZodDto(UpdateFaqSchema) {}

export class FaqLocaleParamDto extends createZodDto(FaqLocaleParamSchema) {}
