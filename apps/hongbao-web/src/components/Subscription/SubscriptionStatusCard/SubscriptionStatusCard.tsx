"use client";

import ActivePlan from "@/components/Subscription/SubscriptionStatusCard/components/ActivePlan/ActivePlan";
import EndedPlan from "@/components/Subscription/SubscriptionStatusCard/components/EndedPlan/EndedPlan";
import PlanNotice from "@/components/Subscription/SubscriptionStatusCard/components/PlanNotice/PlanNotice";
import useContainer from "@/components/Subscription/SubscriptionStatusCard/useContainer";
import { Skeleton } from "@mantine/core";
import { SubscriptionState } from "@repo/shared";
import React from "react";

/**
 * The signed-in user's plan, on every page that shows it. An active plan is a filled red envelope
 * card, an ended one is the same card in grey, and the rest are plain notices.
 */
const SubscriptionStatusCard: React.FC = () => {
  const {
    subscription,
    isLoading,
    daysLeft,
    usedPct,
    daysSinceEnd,
    isEndingSoon,
    ordersHref,
  } = useContainer();

  if (isLoading) return <Skeleton h={230} radius={24} />;
  if (!subscription) return null;

  if (subscription.state === SubscriptionState.ACTIVE) {
    return (
      <ActivePlan
        subscription={subscription}
        daysLeft={daysLeft}
        usedPct={usedPct}
        isEndingSoon={isEndingSoon}
        ordersHref={ordersHref}
      />
    );
  }
  if (subscription.state === SubscriptionState.EXPIRED) {
    return (
      <EndedPlan subscription={subscription} daysSinceEnd={daysSinceEnd} />
    );
  }
  return <PlanNotice subscription={subscription} ordersHref={ordersHref} />;
};

export default SubscriptionStatusCard;
