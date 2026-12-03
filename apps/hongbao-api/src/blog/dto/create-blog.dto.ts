import { CreateBlogSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { CreateBlogSchema };

export class CreateBlogDto extends createZodDto(CreateBlogSchema) {}
