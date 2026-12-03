import {
  CreateReviewFormLinkSchema,
  UpdateReviewFormLinkSchema,
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateReviewFormLinkDto extends createZodDto(
  CreateReviewFormLinkSchema,
) {}

export class UpdateReviewFormLinkDto extends createZodDto(
  UpdateReviewFormLinkSchema,
) {}
