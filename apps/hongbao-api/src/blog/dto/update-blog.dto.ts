import { UpdateBlogSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { UpdateBlogSchema };

export class UpdateBlogDto extends createZodDto(UpdateBlogSchema) {}
