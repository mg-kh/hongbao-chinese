import { type Prisma } from '@prisma/client';
import { type TQuestionData } from '@repo/shared';

/** Question `data` is free-form JSON; anything but an object reads as empty. */
export const asQuestionData = (data: Prisma.JsonValue): TQuestionData =>
  data && typeof data === 'object' && !Array.isArray(data) ? data : {};
