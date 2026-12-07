import {
  PrivacyPolicyLocaleParamSchema,
  UpsertPrivacyPolicySchema,
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class PrivacyPolicyLocaleParamDto extends createZodDto(
  PrivacyPolicyLocaleParamSchema,
) {}

export class UpsertPrivacyPolicyDto extends createZodDto(
  UpsertPrivacyPolicySchema,
) {}
