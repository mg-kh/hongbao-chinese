import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { BulkCreateCardDto } from './dto/bulk-create-card.dto';
import { CreateCardDto } from './dto/create-card.dto';
import { FilterCardDto } from './dto/filter-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';

const cardInclude = {
  flashcard: {
    select: {
      id: true,
      name: true,
      category: { select: { id: true, name: true } },
    },
  },
} as const;

/** Tone-marked vowels and their plain letters, for `translate()` in SQL. */
const TONED = 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛÜ';
const PLAIN = 'aaaaeeeeiiiioooouuuuvvvvvaaaaeeeeiiiioooouuuuvvvvv';

/**
 * Pinyin reduced to bare letters - no tone marks, tone numbers, spaces or
 * apostrophes; ü written as v - so "xué shēng", "xue2sheng1" and
 * "xuesheng" compare equal.
 */
const plainPinyin = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/u\u0308/g, 'v')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');

@Injectable()
export class CardService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.card.create({
        data,
        include: cardInclude,
      });
      return successResponse({ data: res });
    });
  }

  /** All-or-nothing: one bad card (e.g. unknown flashcard) rejects the batch. */
  async bulkCreate({ flashcardId, cards }: BulkCreateCardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.card.createMany({
        data: cards.map((card) => ({ ...card, flashcardId: flashcardId ?? null })),
      });
      return successResponse({ data: { count: res.count } });
    });
  }

  async findAll({
    categoryId,
    flashcardId,
    search,
    page = 1,
    limit = 10,
  }: Partial<FilterCardDto> = {}) {
    return withErrorHandling(async () => {
      const skip = (page - 1) * limit;
      const term = search?.trim();
      const where: Prisma.CardWhereInput = {
        ...(categoryId && { flashcard: { categoryId } }),
        ...(flashcardId && { flashcardId }),
        ...(term && {
          OR: [
            { cnWord: { contains: term, mode: 'insensitive' } },
            { id: { in: await this.findIdsByPinyin(term) } },
          ],
        }),
      };

      const [items, total] = await this.prisma.$transaction([
        this.prisma.card.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          include: cardInclude,
          skip,
          take: limit,
        }),
        this.prisma.card.count({ where }),
      ]);

      return successResponse({
        data: {
          items,
          page,
          limit,
          total,
          totalPage: Math.ceil(total / limit),
        },
      });
    });
  }

  /**
   * Ids of cards whose pinyin contains `term`, comparing both sides without
   * tones, spaces or apostrophes. Empty when the term has no latin letters
   * (e.g. it is Chinese), which then only matches on the word.
   */
  private async findIdsByPinyin(term: string): Promise<string[]> {
    const plain = plainPinyin(term);
    if (!plain) return [];
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Card"
      WHERE regexp_replace(
        translate(lower("pinyin"), ${TONED}, ${PLAIN}),
        '[^a-z]', '', 'g'
      ) LIKE ${`%${plain}%`}
    `;
    return rows.map((r) => r.id);
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      const card = await this.prisma.card.findUnique({
        where: { id },
        include: cardInclude,
      });
      if (!card) throw new NotFoundException('Card not found');
      return successResponse({ data: card });
    });
  }

  async update(id: string, data: UpdateCardDto) {
    return withErrorHandling(async () => {
      const res = await this.prisma.card.update({
        where: { id },
        data,
        include: cardInclude,
      });
      return successResponse({ data: res });
    });
  }

  async remove(id: string) {
    return withErrorHandling(async () => {
      const res = await this.prisma.card.delete({ where: { id } });
      return successResponse({ data: res });
    });
  }
}
