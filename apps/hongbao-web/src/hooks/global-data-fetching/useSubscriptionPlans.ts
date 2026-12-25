import useApiQuery from "@/hooks/fetching/useApiQuery";
import type { SubscriptionPlan } from "@repo/shared";

export const SUBSCRIPTION_PLANS_KEY = "subscription-plans";

// Module-level so react-query doesn't see a new function every render.
const selectData = (res: { data: SubscriptionPlan[] }) => res?.data ?? [];

/** What a plan costs right now, with its live promotion taken off. */
export const planPrice = (
  plan: Pick<SubscriptionPlan, "price" | "promotion">,
) => plan.promotion?.salePrice ?? plan.price;

/** Plans on sale (`subscription-plans`), in display order. */
const useSubscriptionPlans = () => {
  const { data, isLoading, isError } = useApiQuery<
    { data: SubscriptionPlan[] },
    SubscriptionPlan[]
  >({
    url: "subscription-plans",
    isPublic: true,
    key: [SUBSCRIPTION_PLANS_KEY],
    select: selectData,
    staleTime: 30_000,
  });

  return { plans: data ?? [], isLoading, isError };
};

export default useSubscriptionPlans;
