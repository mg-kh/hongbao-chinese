import {
  promotionPrice,
  promotionStatus,
  PromotionStatus,
  PromotionType,
} from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service';
import {
  PROMOTION_CACHE_TTL_MS,
  PromotionPricingService,
} from './promotion-pricing.service';

describe('promotionPrice', () => {
  const pct = (value: number) => ({
    discountType: PromotionType.PERCENTAGE,
    discountValue: value,
  });
  const off = (value: number) => ({
    discountType: PromotionType.AMOUNT_OFF,
    discountValue: value,
  });

  it('takes a rounded percent off', () => {
    expect(promotionPrice(30000, pct(30))).toBe(21000);
    expect(promotionPrice(999, pct(33))).toBe(669);
  });

  it('takes an amount off the list price, never below 0', () => {
    expect(promotionPrice(30000, off(2000))).toBe(28000);
    expect(promotionPrice(1500, off(2000))).toBe(0);
  });

  it('keeps free products free', () => {
    expect(promotionPrice(0, pct(50))).toBe(0);
  });
});

describe('promotionStatus', () => {
  const now = new Date('2026-12-14T00:00:00Z');
  const day = 86_400_000;
  const at = (offsetDays: number) => new Date(now.getTime() + offsetDays * day);

  it.each([
    [{ isActive: false }, PromotionStatus.INACTIVE],
    [{ isActive: true }, PromotionStatus.LIVE],
    [{ isActive: true, startsAt: at(1) }, PromotionStatus.SCHEDULED],
    [{ isActive: true, endsAt: at(-1) }, PromotionStatus.ENDED],
    [{ isActive: true, startsAt: at(-1), endsAt: at(1) }, PromotionStatus.LIVE],
  ])('%j -> %s', (promo, expected) => {
    expect(promotionStatus(promo, now)).toBe(expected);
  });
});

describe('PromotionPricingService', () => {
  const row = (
    productId: string,
    promotion: Partial<{
      id: string;
      discountType: PromotionType;
      discountValue: number;
      startsAt: Date | null;
      endsAt: Date | null;
    }>,
  ) => ({
    courseId: productId,
    mockTestId: null,
    flashcardId: null,
    promotion: {
      id: 'promo-1',
      name: 'Sale',
      discountType: PromotionType.PERCENTAGE,
      discountValue: 20,
      startsAt: null,
      endsAt: null,
      ...promotion,
    },
  });

  const setup = (rows: ReturnType<typeof row>[]) => {
    const findMany = jest.fn().mockResolvedValue(rows);
    const prisma = { promotionItem: { findMany } } as unknown as PrismaService;
    return { service: new PromotionPricingService(prisma), findMany };
  };

  it('prices live promotions and skips free or unpromoted products', async () => {
    const { service } = setup([row('a', {}), row('free', {})]);
    const res = await service.resolveFresh([
      { id: 'a', price: 10000 },
      { id: 'free', price: 0 },
      { id: 'none', price: 5000 },
    ]);
    expect(res.get('a')).toMatchObject({ salePrice: 8000, discount: 2000 });
    expect(res.has('free')).toBe(false);
    expect(res.has('none')).toBe(false);
  });

  it('ignores a promotion that has not started yet', async () => {
    const future = new Date(Date.now() + 60_000);
    const { service } = setup([row('a', { startsAt: future })]);
    const res = await service.resolveFresh([{ id: 'a', price: 10000 }]);
    expect(res.size).toBe(0);
  });

  it('picks the cheapest when two promotions overlap', async () => {
    const { service } = setup([
      row('a', { id: 'p10', discountValue: 10 }),
      row('a', { id: 'p40', discountValue: 40 }),
    ]);
    const res = await service.resolveFresh([{ id: 'a', price: 10000 }]);
    expect(res.get('a')).toMatchObject({ id: 'p40', salePrice: 6000 });
  });

  it('reuses the cached snapshot until invalidated or expired', async () => {
    jest.useFakeTimers();
    try {
      const { service, findMany } = setup([row('a', {})]);
      const products = [{ id: 'a', price: 10000 }];

      // Concurrent misses share one query.
      await Promise.all([
        service.resolveCached(products),
        service.resolveCached(products),
      ]);
      expect(findMany).toHaveBeenCalledTimes(1);

      service.invalidate();
      await service.resolveCached(products);
      expect(findMany).toHaveBeenCalledTimes(2);

      jest.advanceTimersByTime(PROMOTION_CACHE_TTL_MS + 1);
      await service.resolveCached(products);
      expect(findMany).toHaveBeenCalledTimes(3);
    } finally {
      jest.useRealTimers();
    }
  });
});
