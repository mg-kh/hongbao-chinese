import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { R2Service } from '../../r2/r2.service';
import { successResponse } from '../../utils/response';
import { withErrorHandling } from '../../utils/withErrorHandling';
import {
  CreateFestiveGreetingDto,
  UpdateFestiveGreetingDto,
} from './dto/festive-greeting.dto';

// Festival days are counted in Myanmar time, where the users are.
const TIME_ZONE = 'Asia/Yangon';

/** "YYYY-MM-DD" -> the UTC-midnight Date Prisma uses for a @db.Date column. */
const toDbDate = (isoDate: string) => new Date(`${isoDate}T00:00:00.000Z`);

/** Today's date in Myanmar, as a @db.Date value. */
const todayInMyanmar = () =>
  // en-CA formats as YYYY-MM-DD
  toDbDate(new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE }));

/** @db.Date value -> "YYYY-MM-DD", so clients never shift it by timezone. */
const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

const serialize = <T extends { startDate: Date; endDate: Date }>(row: T) => ({
  ...row,
  startDate: toIsoDate(row.startDate),
  endDate: toIsoDate(row.endDate),
});

const withDbDates = <T extends { startDate?: string; endDate?: string }>(
  data: T,
) => ({
  ...data,
  ...(data.startDate && { startDate: toDbDate(data.startDate) }),
  ...(data.endDate && { endDate: toDbDate(data.endDate) }),
});

@Injectable()
export class FestiveGreetingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2Service: R2Service,
  ) {}

  async create(data: CreateFestiveGreetingDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.festiveGreeting.create({
        data: withDbDates(data),
      });
      return successResponse({ data: serialize(res) });
    });
  }

  async findAll() {
    return withErrorHandling(async () => {
      const res = await this.prisma.festiveGreeting.findMany({
        orderBy: [{ startDate: 'desc' }, { createdAt: 'desc' }],
      });
      return successResponse({ data: res.map(serialize) });
    });
  }

  /**
   * The greeting running today, for the public home page banner, or null.
   * When ranges overlap, the one that started most recently wins.
   */
  async findCurrent() {
    return withErrorHandling(async () => {
      const today = todayInMyanmar();
      const res = await this.prisma.festiveGreeting.findFirst({
        where: {
          isActive: true,
          startDate: { lte: today },
          endDate: { gte: today },
        },
        orderBy: [{ startDate: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          colorFrom: true,
          colorTo: true,
          greeting: true,
          pinyin: true,
          message: true,
          imageUrl: true,
          startDate: true,
          endDate: true,
        },
      });
      return successResponse({ data: res ? serialize(res) : null });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.festiveGreeting.findUnique({
        where: { id },
      });
      if (!res) throw new NotFoundException('Festive greeting not found');
      return successResponse({ data: serialize(res) });
    });
  }

  async update(id: string, data: UpdateFestiveGreetingDto) {
    return withErrorHandling(async () => {
      const existing = await this.prisma.festiveGreeting.findUnique({
        where: { id },
        select: { imageUrl: true, startDate: true, endDate: true },
      });
      if (!existing) throw new NotFoundException('Festive greeting not found');

      const start = data.startDate ?? toIsoDate(existing.startDate);
      const end = data.endDate ?? toIsoDate(existing.endDate);
      if (end < start) {
        throw new BadRequestException(
          'End date must be on or after the start date',
        );
      }

      const res = await this.prisma.festiveGreeting.update({
        where: { id },
        data: withDbDates(data),
      });

      // The image was replaced or removed: drop the old file from R2.
      if (
        data.imageUrl !== undefined &&
        existing.imageUrl &&
        existing.imageUrl !== res.imageUrl
      ) {
        await this.r2Service.deleteByPublicUrl(existing.imageUrl);
      }
      return successResponse({ data: serialize(res) });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.festiveGreeting.delete({ where: { id } });
      await this.r2Service.deleteByPublicUrl(res.imageUrl);
      return successResponse({ data: serialize(res) });
    });
  }
}
