import useMySubscription from "@/hooks/global-data-fetching/useMySubscription";
import useProfile from "@/hooks/global-data-fetching/useProfile";
import { useAuth } from "@clerk/nextjs";
import { differenceInCalendarDays } from "date-fns";
import { useState } from "react";

const DAY_MS = 24 * 60 * 60 * 1000;
/** From this many days left, the card asks the user to renew. */
const ENDING_SOON_DAYS = 7;

const useContainer = () => {
  const { subscription, isLoading } = useMySubscription();
  const { isSignedIn } = useAuth();
  const { data: user } = useProfile();
  const [now] = useState(() => Date.now());

  const start = subscription?.startedAt
    ? new Date(subscription.startedAt).getTime()
    : null;
  const end = subscription?.expiredAt
    ? new Date(subscription.expiredAt).getTime()
    : null;

  const msLeft = end === null ? 0 : Math.max(0, end - now);
  const daysLeft = Math.ceil(msLeft / DAY_MS);
  const usedPct =
    start !== null && end !== null && end > start
      ? Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100))
      : 0;

  const daysSinceEnd =
    end === null ? 0 : Math.max(0, differenceInCalendarDays(now, end));

  return {
    subscription,
    // Signed-out visitors (shop) never get a card, so no placeholder either.
    isLoading: !!isSignedIn && isLoading,
    daysLeft,
    usedPct,
    daysSinceEnd,
    isEndingSoon: daysLeft <= ENDING_SOON_DAYS,
    // The profile URL takes our own user id, not Clerk's.
    ordersHref: `/profile/${user?.id}/purchase-history`,
  };
};

export default useContainer;
