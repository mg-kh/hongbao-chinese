"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import SubscriptionPlanPage from "@/app/[locale]/(dashboard)/dashboard/promotion/subscription-plans/components/SubscriptionPlanPage/SubscriptionPlanPage";

const SubscriptionPlans = () => {
  return (
    <EditDrawerProvider>
      <SubscriptionPlanPage />
    </EditDrawerProvider>
  );
};

export default SubscriptionPlans;
