import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { R2Service } from '../../r2/r2.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import {
  CreateBankAccountDto,
  UpdateBankAccountDto,
} from './dto/bank-account.dto';

const orderBy = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }];

@Injectable()
export class BankAccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateBankAccountDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.bankAccount.create({ data });
      return successResponse({ data: res });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.bankAccount.findMany({ orderBy });
      return successResponse({ data: res });
    });
  }

  /** Active accounts only, for the public checkout page. */
  async findActive() {
    return withErrorHandling(async () => {
      const res = await this.prisma.bankAccount.findMany({
        where: { isActive: true },
        orderBy,
        select: {
          id: true,
          bankName: true,
          accountName: true,
          accountNumber: true,
          qrImageUrl: true,
          note: true,
        },
      });
      return successResponse({ data: res });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.bankAccount.findUnique({ where: { id } });
      if (!res) throw new NotFoundException('Bank account not found');
      return successResponse({ data: res });
    });
  }

  async update(id: string, data: UpdateBankAccountDto) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.bankAccount.findUnique({
        where: { id },
        select: { qrImageUrl: true },
      });
      if (!existing) throw new NotFoundException('Bank account not found');

      const res = await this.prisma.bankAccount.update({ where: { id }, data });

      // The QR was replaced or removed: drop the old file from R2.
      if (
        data.qrImageUrl !== undefined &&
        existing.qrImageUrl &&
        existing.qrImageUrl !== res.qrImageUrl
      ) {
        await this.r2Service.deleteByPublicUrl(existing.qrImageUrl);
      }
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.bankAccount.delete({ where: { id } });
      await this.r2Service.deleteByPublicUrl(res.qrImageUrl);
      return successResponse({ data: res });
    });
  }
}
