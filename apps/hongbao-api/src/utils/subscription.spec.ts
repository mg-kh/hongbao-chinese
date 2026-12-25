import { PrismaService } from '../prisma/prisma.service';
import { grantSubscription, isSubscriptionActive } from './subscription';

const now = new Date('2026-12-25T10:00:00Z');

describe('isSubscriptionActive', () => {
  it('is active only until the expiry', () => {
    const at = (iso: string) => ({ expiredAt: new Date(iso) });
    expect(isSubscriptionActive(at('2026-12-25T10:00:01Z'), now)).toBe(true);
    expect(isSubscriptionActive(at('2026-12-25T10:00:00Z'), now)).toBe(false);
    expect(isSubscriptionActive(null, now)).toBe(false);
  });
});

describe('grantSubscription', () => {
  const run = async (
    existing: { startedAt: Date; expiredAt: Date } | null,
    months: number,
  ) => {
    const upsert = jest.fn(({ update }: { update: object }) => update);
    const tx = {
      subscription: {
        findUnique: jest.fn().mockResolvedValue(existing),
        upsert,
      },
    } as unknown as PrismaService;
    return grantSubscription(tx, {
      userId: 'u',
      orderNo: 'HB-1',
      planId: 'p',
      months,
      now,
    });
  };

  it('starts a new subscription from now', async () => {
    expect(await run(null, 1)).toMatchObject({
      startedAt: now,
      expiredAt: new Date('2027-01-24T10:00:00Z'),
    });
  });

  it('adds a renewal to the time left', async () => {
    const startedAt = new Date('2026-12-01T00:00:00Z');
    const expiredAt = new Date('2027-01-01T00:00:00Z');
    expect(await run({ startedAt, expiredAt }, 3)).toMatchObject({
      startedAt,
      expiredAt: new Date('2027-04-01T00:00:00Z'),
    });
  });

  it('gives 30 days per month in February too', async () => {
    const feb = new Date('2027-02-10T00:00:00Z');
    expect(await run({ startedAt: now, expiredAt: feb }, 1)).toMatchObject({
      expiredAt: new Date('2027-03-12T00:00:00Z'),
    });
  });

  it('restarts from now once it has lapsed', async () => {
    const past = new Date('2026-11-01T00:00:00Z');
    expect(await run({ startedAt: past, expiredAt: past }, 1)).toMatchObject({
      startedAt: now,
      expiredAt: new Date('2027-01-24T10:00:00Z'),
    });
  });
});
