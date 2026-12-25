import {
  CreateHowItWorksVideoSchema,
  FilterPublicHowItWorksVideoSchema,
  UpdateHowItWorksVideoSchema,
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateHowItWorksVideoDto extends createZodDto(
  CreateHowItWorksVideoSchema,
) {}

export class UpdateHowItWorksVideoDto extends createZodDto(
  UpdateHowItWorksVideoSchema,
) {}

export class FilterPublicHowItWorksVideoDto extends createZodDto(
  FilterPublicHowItWorksVideoSchema,
) {}
