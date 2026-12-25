import { UpdateReelSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateReelDto extends createZodDto(UpdateReelSchema) {}
