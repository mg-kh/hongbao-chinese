"use client";

import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useSubscriptionPlans, {
  planPrice,
} from "@/hooks/global-data-fetching/useSubscriptionPlans";
import {
  appliedPromoCodesAtom,
  type TAppliedPromoCode,
} from "@/store/promoCode.store";
import type { TErrorOptions } from "@/types/general.type";
import {
  promoCodeDiscount,
  type UseClientPromoCodeRequest,
} from "@repo/shared";
import { isAxiosError } from "axios";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

const errorMessage = (e: unknown) =>
  isAxiosError<TErrorOptions>(e) ? e.response?.data?.message : undefined;

/**
 * The plan being bought (`?plan=`) and what it costs, shared by every
 * checkout step. The API works the price out again and refuses the order if
 * it disagrees.
 */
const usePlanCheckout = () => {
  const t = useTranslations("Checkout.PromoCode");
  const planId = useSearchParams().get("plan") ?? "";
  const { plans, isLoading } = useSubscriptionPlans();
  const plan = plans.find((p) => p.id === planId) ?? null;

  const [appliedPromoCodes, setAppliedPromoCodes] = useAtom(
    appliedPromoCodesAtom,
  );
  const promoCode = appliedPromoCodes[planId] ?? null;

  const { mutateAsync: apply, isPending: isApplying } = useMutationQuery<
    { data: TAppliedPromoCode },
    UseClientPromoCodeRequest
  >({ url: "promo-code/apply" });
  const { mutateAsync: release, isPending: isRemoving } = useMutationQuery<
    unknown,
    UseClientPromoCodeRequest
  >({ url: "promo-code/apply", method: "delete" });

  const price = plan ? planPrice(plan) : 0;
  const promoDiscount = promoCode ? promoCodeDiscount(promoCode, price) : 0;

  /** Drops the code locally, e.g. once an order has used it. */
  const forgetPromoCode = useCallback(
    () =>
      setAppliedPromoCodes((prev) => {
        const next = { ...prev };
        delete next[planId];
        return next;
      }),
    [planId, setAppliedPromoCodes],
  );

  /** Returns an error message, or null when the code was applied. */
  const applyPromoCode = async (input: string): Promise<string | null> => {
    const code = input.trim();
    if (!code) return t("enter_code");
    try {
      const res = await apply({ code, planId });
      setAppliedPromoCodes((prev) => ({ ...prev, [planId]: res.data }));
      return null;
    } catch (e) {
      return errorMessage(e) || t("invalid_code");
    }
  };

  /** Returns an error message, or null when the code was removed. */
  const removePromoCode = async (): Promise<string | null> => {
    if (!promoCode) return null;
    try {
      await release({ code: promoCode.code, planId });
    } catch (e) {
      // 404: the server no longer holds it, so only our copy is left.
      if (!isAxiosError(e) || e.response?.status !== 404) {
        return errorMessage(e) || t("remove_failed");
      }
    }
    forgetPromoCode();
    return null;
  };

  return {
    plan,
    isLoading,
    /** After any promotion, before the promo code. */
    price,
    promotionDiscount: plan ? plan.price - price : 0,
    promoCode,
    promoDiscount,
    total: Math.max(price - promoDiscount, 0),
    applyPromoCode,
    removePromoCode,
    forgetPromoCode,
    isApplying,
    isRemoving,
  };
};

export default usePlanCheckout;
