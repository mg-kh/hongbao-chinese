import { CouponToMockTestSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export { CouponToMockTestSchema };

export class CouponToMockTestDto extends createZodDto(CouponToMockTestSchema) {}
