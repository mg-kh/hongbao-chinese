"use client";

import PlanCard from "@/components/Subscription/PlanCard/PlanCard";
import useMySubscription from "@/hooks/global-data-fetching/useMySubscription";
import useSubscriptionPlans from "@/hooks/global-data-fetching/useSubscriptionPlans";
import { Skeleton, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import React from "react";

const GRID = "grid! grid-cols-1! gap-5! sm:grid-cols-2! lg:grid-cols-3!";

/** Every plan on sale. Used by the home page and the plans page. */
const PlanGrid: React.FC = () => {
  const t = useTranslations("Subscription.PlanGrid");
  const { plans, isLoading, isError } = useSubscriptionPlans();
  const { isActive, hasPendingOrder } = useMySubscription();

  if (isLoading) {
    return (
      <div aria-busy className={GRID}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} h={340} radius={24} />
        ))}
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <Text c="gray.6" ta="center" className="py-10!">
        {t(isError ? "load_error" : "empty")}
      </Text>
    );
  }

  return (
    <div className={GRID}>
      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          isRenewal={isActive}
          hasPendingOrder={hasPendingOrder}
        />
      ))}
    </div>
  );
};

export default PlanGrid;
