import { UpdateUserRoleSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateUserRoleDto extends createZodDto(UpdateUserRoleSchema) {}
