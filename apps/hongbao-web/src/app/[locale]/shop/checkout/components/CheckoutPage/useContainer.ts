"use client";

import usePlanCheckout from "@/app/[locale]/shop/checkout/hooks/usePlanCheckout";
import useMySubscription from "@/hooks/global-data-fetching/useMySubscription";
import { useMounted } from "@mantine/hooks";
import { useState } from "react";

export type TCheckoutView =
  "submitted" | "loading" | "pending" | "no_plan" | "form";

const useContainer = () => {
  const { plan, isLoading } = usePlanCheckout();
  const { hasPendingOrder, isLoading: isLoadingMine } = useMySubscription();
  // The applied promo code is read from localStorage, so wait for the client.
  const mounted = useMounted();
  const [submitted, setSubmitted] = useState(false);

  const view: TCheckoutView = submitted
    ? "submitted"
    : !mounted || isLoading || isLoadingMine
      ? "loading"
      : hasPendingOrder
        ? "pending"
        : !plan
          ? "no_plan"
          : "form";

  return { view, onSubmitted: () => setSubmitted(true) };
};

export default useContainer;
