"use client";

import usePlanCheckout from "@/app/[locale]/shop/checkout/hooks/usePlanCheckout";
import { Button, Text, TextInput } from "@mantine/core";
import { TicketIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

/** Enter a promo code for the plan, or see and remove the applied one. */
const PromoCodeField: React.FC = () => {
  const t = useTranslations("Checkout.PromoCode");
  const { promoCode, applyPromoCode, removePromoCode, isApplying, isRemoving } =
    usePlanCheckout();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (promoCode) {
    return (
      <div className="flex! flex-col! gap-1!">
        <div className="flex! items-center! justify-between! gap-2! rounded-lg! bg-hongbao-red-50! px-3! py-2!">
          <span className="flex! min-w-0! items-center! gap-1.5! text-hongbao-red-600! dark:text-night-red!">
            <TicketIcon size={15} weight="fill" className="shrink-0!" />
            <Text size="sm" fw={700} c="inherit" lineClamp={1}>
              {promoCode.code}
            </Text>
          </span>
          <Button
            variant="subtle"
            color="gray"
            size="compact-xs"
            loading={isRemoving}
            onClick={async () => setError(await removePromoCode())}
          >
            {t("remove")}
          </Button>
        </div>
        {error && (
          <Text size="xs" c="red.6">
            {error}
          </Text>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const message = await applyPromoCode(code);
        setError(message);
        if (!message) setCode("");
      }}
      className="flex! items-start! gap-2!"
    >
      <TextInput
        value={code}
        onChange={(e) => {
          setCode(e.currentTarget.value);
          setError(null);
        }}
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        error={error}
        radius="md"
        size="sm"
        className="flex-1!"
        classNames={{ input: "uppercase! placeholder:normal-case!" }}
      />
      <Button
        type="submit"
        variant="light"
        color="hongbao-red"
        radius="md"
        size="sm"
        disabled={!code.trim()}
        loading={isApplying}
      >
        {t("apply")}
      </Button>
    </form>
  );
};

export default PromoCodeField;
