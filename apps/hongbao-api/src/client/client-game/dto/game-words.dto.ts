import { GameWordsSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class GameWordsDto extends createZodDto(GameWordsSchema) {}
