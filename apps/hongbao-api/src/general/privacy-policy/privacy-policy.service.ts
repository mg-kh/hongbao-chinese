import { Injectable } from '@nestjs/common';
import type { PrivacyPolicyLocale } from '@repo/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import { UpsertPrivacyPolicyDto } from './dto/privacy-policy.dto';

// Editor HTML with no text and no media (e.g. "<p></p>") counts as empty.
const isBlankHtml = (html: string) =>
  !/<(img|video|audio|iframe)\b/i.test(html) &&
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim().length === 0;

@Injectable()
export class PrivacyPolicyService {
  constructor(private readonly prisma: PrismaService) {}

  /** The stored document, or an empty one when it was never written. */
  async findOne(locale: PrivacyPolicyLocale) {
    return withErrorHandling(async () => {
      const res = await this.prisma.privacyPolicy.findUnique({
        where: { locale },
      });
      return successResponse({
        data: res ?? { locale, content: '', createdAt: null, updatedAt: null },
      });
    });
  }

  async upsert(
    locale: PrivacyPolicyLocale,
    { content }: UpsertPrivacyPolicyDto,
  ) {
    return withErrorHandling(async () => {
      const value = isBlankHtml(content) ? '' : content;
      const res = await this.prisma.privacyPolicy.upsert({
        where: { locale },
        create: { locale, content: value },
        update: { content: value },
      });
      return successResponse({ data: res });
    });
  }

  /** For the public page: null when nothing has been written for the locale. */
  async findPublished(locale: PrivacyPolicyLocale) {
    return withErrorHandling(async () => {
      const res = await this.prisma.privacyPolicy.findUnique({
        where: { locale },
        select: { content: true, updatedAt: true },
      });
      return successResponse({ data: res?.content ? res : null });
    });
  }
}
