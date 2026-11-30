import { SubmitQuizAnswersSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class SubmitQuizAnswersDto extends createZodDto(
  SubmitQuizAnswersSchema,
) {}
