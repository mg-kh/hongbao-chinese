import { UpdateReelSeasonSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateReelSeasonDto extends createZodDto(UpdateReelSeasonSchema) {}
