import { Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  /** `lifetime`: one-off price, no per-month caption. */
  data: {
    price: number;
    perTime: number;
    isFree: boolean;
    lifetime?: boolean;
    /** Struck-through list price, shown when above `price` (a promotion). */
    originalPrice?: number;
  };
  size?: "lg" | "md" | "sm";
}

const PriceText: React.FC<Props> = ({ data, size = "lg" }) => {
  const t = useTranslations("Shared.PriceText");
  const months = data?.perTime || 1;
  const priceSize = {
    lg: "text-[40px]!",
    md: "text-[24px]!",
    sm: "text-[17px]!",
  }[size];
  const priceClassName = `${priceSize} text-hongbao-red-600! dark:text-night-red!`;
  const captionSize = { lg: "sm", md: "xs", sm: "10px" }[size];
  const currencySize = { lg: "text-sm!", md: "text-xs!", sm: "text-[10px]!" }[
    size
  ];

  if (data?.isFree) {
    return (
      <div className="flex! flex-col! gap-1!">
        <Text component="span" fw={800} lh={1} className={priceClassName}>
          {t("free")}
        </Text>
        <Text size={captionSize} c="gray.6">
          {t("no_payment_required")}
        </Text>
      </div>
    );
  }

  // Struck-through list price: large enough to read next to the sale price.
  const originalSize = { lg: "text-xl!", md: "text-base!", sm: "text-[13px]!" }[
    size
  ];
  const showOriginal =
    data?.originalPrice !== undefined &&
    data.originalPrice > (data?.price || 0);

  return (
    <div className="flex! flex-wrap! items-baseline! gap-x-2! gap-y-1!">
      {showOriginal && (
        <Text
          component="span"
          fw={600}
          lh={1}
          td="line-through"
          c="gray.5"
          className={`${originalSize} basis-full!`}
        >
          {data.originalPrice?.toLocaleString("en-US")} MMK
        </Text>
      )}
      <Text component="span" fw={800} lh={1} className={priceClassName}>
        {(data?.price || 0).toLocaleString("en-US")}
      </Text>
      <Text
        component="span"
        fw={700}
        className={`${currencySize} uppercase! tracking-wider! text-hongbao-red-400!`}
      >
        MMK
      </Text>
      <Text component="span" size={captionSize} c="gray.6">
        {data?.lifetime ? t("lifetime") : t("per_months", { count: months })}
      </Text>
    </div>
  );
};

export default PriceText;
