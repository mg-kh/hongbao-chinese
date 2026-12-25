import { CreateReelSeasonSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateReelSeasonDto extends createZodDto(CreateReelSeasonSchema) {}
