import { TUserSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { ADMIN_GRANT_PREFIX } from "@repo/shared";
import { differenceInCalendarDays } from "date-fns";

/** Same rule as the API: only the expiry decides. */
export const isSubscriptionActive = (
  subscription: { expiredAt: string } | null | undefined,
  now = new Date(),
) => !!subscription && new Date(subscription.expiredAt) > now;

export const isAdminGrant = (orderNo: string) =>
  orderNo.startsWith(ADMIN_GRANT_PREFIX);

/** Days left and the share of the whole period (0-1) still to go. */
export const subscriptionTimeLeft = (
  { startedAt, expiredAt }: TUserSubscription,
  now = new Date(),
) => {
  const start = new Date(startedAt).getTime();
  const end = new Date(expiredAt).getTime();
  const share = end > start ? (end - now.getTime()) / (end - start) : 0;
  return {
    daysLeft: Math.max(differenceInCalendarDays(end, now), 0),
    remaining: Math.min(Math.max(share, 0), 1),
  };
};
