import { SyncBlogBookmarksSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class SyncBlogBookmarksDto extends createZodDto(
  SyncBlogBookmarksSchema,
) {}
