import {
  planPrice,
  SUBSCRIPTION_PLANS_KEY,
} from "@/hooks/global-data-fetching/useSubscriptionPlans";
import type { SubscriptionPlan } from "@repo/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

const MAX_TIMEOUT = 2 ** 31 - 1;

const useContainer = (plan: SubscriptionPlan) => {
  const queryClient = useQueryClient();
  const price = planPrice(plan);
  const onSale = price < plan.price;

  // Refetch when the sale ends so the list price returns without a reload.
  const saleEndsAt = onSale ? plan.promotion?.endsAt : null;
  useEffect(() => {
    if (!saleEndsAt) return;
    const delay = new Date(saleEndsAt).getTime() - Date.now();
    // Longer delays overflow setTimeout and would fire straight away.
    if (delay > MAX_TIMEOUT) return;
    const id = setTimeout(
      () => {
        void queryClient.invalidateQueries({
          queryKey: [SUBSCRIPTION_PLANS_KEY],
        });
      },
      Math.max(0, delay),
    );
    return () => clearTimeout(id);
  }, [saleEndsAt, queryClient]);

  return {
    price,
    onSale,
    perMonth: Math.round(price / plan.months),
    checkoutHref: `/shop/checkout?plan=${encodeURIComponent(plan.id)}`,
  };
};

export default useContainer;
