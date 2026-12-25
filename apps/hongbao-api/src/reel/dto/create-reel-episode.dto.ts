import { CreateReelEpisodeSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateReelEpisodeDto extends createZodDto(
  CreateReelEpisodeSchema,
) {}
