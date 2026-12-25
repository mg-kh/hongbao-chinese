import { CreateReelSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateReelDto extends createZodDto(CreateReelSchema) {}
