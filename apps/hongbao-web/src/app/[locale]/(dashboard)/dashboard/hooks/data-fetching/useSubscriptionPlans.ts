import useApiQuery from "@/hooks/fetching/useApiQuery";
import type { DashboardSubscriptionPlan } from "@repo/shared";

export const SUBSCRIPTION_PLAN_KEY = "subscription_plan";

/** Every plan, on or off, in storefront order. */
const useSubscriptionPlans = () => {
  const { data, isLoading } = useApiQuery<
    { data: DashboardSubscriptionPlan[] },
    DashboardSubscriptionPlan[]
  >({
    url: "dashboard/subscription-plan",
    key: SUBSCRIPTION_PLAN_KEY,
    select: (res) => res?.data,
  });

  return { data: data ?? [], isLoading };
};

export default useSubscriptionPlans;
