"use client";

import PromoCodeField from "@/app/[locale]/shop/checkout/components/PromoCodeField/PromoCodeField";
import usePlanCheckout from "@/app/[locale]/shop/checkout/hooks/usePlanCheckout";
import useMySubscription from "@/hooks/global-data-fetching/useMySubscription";
import { Link } from "@/i18n/navigation";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { Divider, Text } from "@mantine/core";
import { addSubscriptionMonths } from "@repo/shared";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import React from "react";

const money = (value: number) =>
  value > 0 ? currencyFormatter({ value, currencySample: "MMK" }) : "0 MMK";

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex! justify-between! gap-3!">
    <Text size="sm" c="gray.6">
      {label}
    </Text>
    <Text size="sm" fw={600} c="hongbao-red" className="shrink-0!">
      {value}
    </Text>
  </div>
);

/** Keeps the plan and total visible through every checkout step. */
const CheckoutSummary: React.FC = () => {
  const t = useTranslations("Checkout.CheckoutSummary");
  const { plan, promotionDiscount, promoDiscount, total } = usePlanCheckout();
  const { subscription, isActive } = useMySubscription();
  if (!plan) return null;

  return (
    <div className="flex! flex-col! gap-3.5! rounded-2xl! bg-surface! p-4! ring-1! ring-gray-200! sm:p-5!">
      <div className="flex! items-start! justify-between! gap-3!">
        <div className="flex! min-w-0! flex-col!">
          <Text fw={700}>{plan.name}</Text>
          <Text size="xs" c="gray.6">
            {t("access", { count: plan.months })}
          </Text>
        </div>
        <Text fw={600} className="shrink-0!">
          {money(plan.price)}
        </Text>
      </div>

      {promotionDiscount > 0 && (
        <Row
          label={plan.promotion?.name ?? t("discounts")}
          value={`-${money(promotionDiscount)}`}
        />
      )}
      {promoDiscount > 0 && (
        <Row label={t("promo_code")} value={`-${money(promoDiscount)}`} />
      )}

      <PromoCodeField />

      <Divider color="gray.2" />
      <div className="flex! items-end! justify-between!">
        <Text fw={700}>{t("total")}</Text>
        <Text fw={800} c="hongbao-red" className="text-xl!">
          {money(total)}
        </Text>
      </div>

      {isActive && subscription?.expiredAt && (
        <Text size="xs" c="gray.6">
          {t("renewal_note", {
            date: format(
              addSubscriptionMonths(
                new Date(subscription.expiredAt),
                plan.months,
              ),
              "dd MMM yyyy",
            ),
          })}
        </Text>
      )}

      <Link
        href="/plans"
        className="w-fit! text-xs! font-bold! no-underline! text-hongbao-red-600! dark:text-night-red! hover:underline!"
      >
        {t("change_plan")}
      </Link>
    </div>
  );
};

export default CheckoutSummary;
