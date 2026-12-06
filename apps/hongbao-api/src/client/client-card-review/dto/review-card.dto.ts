import { ReviewCardSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class ReviewCardDto extends createZodDto(ReviewCardSchema) {}
