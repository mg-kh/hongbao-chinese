import { UpdateReelEpisodeSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateReelEpisodeDto extends createZodDto(
  UpdateReelEpisodeSchema,
) {}
