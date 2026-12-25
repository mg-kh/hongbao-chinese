import { PrismaClient } from '@prisma/client';

export type SeedSubscriptionPlan = {
  name: string;
  months: number;
  price: number;
};

/** Sample prices; edit them in Dashboard > Subscription plans. */
export const SEED_SUBSCRIPTION_PLANS: SeedSubscriptionPlan[] = [
  { name: '1 Month', months: 1, price: 30000 },
  { name: '3 Months', months: 3, price: 80000 },
  { name: '6 Months', months: 6, price: 150000 },
];

/**
 * Adds the sample plans only when there are none, so running the seed again
 * never overwrites plans or prices set in the dashboard.
 */
export async function seedSubscriptionPlans(
  prisma: PrismaClient,
  plans: SeedSubscriptionPlan[] = SEED_SUBSCRIPTION_PLANS,
) {
  if ((await prisma.subscriptionPlan.count()) > 0) {
    console.log('Subscription plans already exist, skipped');
    return;
  }
  await prisma.subscriptionPlan.createMany({
    data: plans.map((plan, sortOrder) => ({ ...plan, sortOrder })),
  });
  console.log(`Seeded ${plans.length} subscription plans`);
}
