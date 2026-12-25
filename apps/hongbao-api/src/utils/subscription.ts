import { type Prisma, type Subscription } from '@prisma/client';
import { addSubscriptionMonths } from '@repo/shared';

/** Purchase lines that sell a subscription (older ones sold products). */
export const planOrderWhere = {
  items: { some: { planId: { not: null } } },
} satisfies Prisma.PurchaseWhereInput;

/** No job marks subscriptions as expired: only `expiredAt` decides. */
export const isSubscriptionActive = (
  subscription: Pick<Subscription, 'expiredAt'> | null | undefined,
  now = new Date(),
) => !!subscription && subscription.expiredAt > now;

/** For lists that just come back empty without a subscription. */
export const hasActiveSubscription = async (
  db: Pick<Prisma.TransactionClient, 'subscription'>,
  userId: string,
) =>
  isSubscriptionActive(
    await db.subscription.findUnique({
      where: { userId },
      select: { expiredAt: true },
    }),
  );

/**
 * Starts or extends a user's subscription by `months` 30-day months. Time
 * stacks on what is left; a lapsed subscription restarts from `now`. Callers
 * must lock the user row first, so two grants can't extend the same expiry.
 */
export const grantSubscription = async (
  tx: Pick<Prisma.TransactionClient, 'subscription'>,
  {
    userId,
    orderNo,
    planId,
    months,
    now = new Date(),
  }: {
    userId: string;
    orderNo: string;
    /** Null for time an admin grants by hand. */
    planId: string | null;
    months: number;
    now?: Date;
  },
) => {
  const existing = await tx.subscription.findUnique({ where: { userId } });
  const active = isSubscriptionActive(existing, now);
  const data = {
    orderNo,
    planId,
    startedAt: active && existing ? existing.startedAt : now,
    expiredAt: addSubscriptionMonths(
      active && existing ? existing.expiredAt : now,
      months,
    ),
  };
  return tx.subscription.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
};
