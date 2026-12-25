"use client";

import { TPurchaseOrder } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/types/purchase-history.type";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useMemo } from "react";

type OrderAction = { label: string; href: string; variant: "filled" | "light" };

const useContainer = (order: TPurchaseOrder) => {
  const { userId } = useParams();
  const t = useTranslations("Profile.PurchaseHistory.OrderCard");

  /** The one action most useful for an order in this state. */
  const primaryAction = useMemo<OrderAction>(() => {
    if (order.status === "APPROVED") {
      return {
        label: t("start_learning"),
        href: `/profile/${userId}/my-purchases`,
        variant: "filled",
      };
    }
    if (order.status === "CANCELLED") {
      return { label: t("try_again"), href: "/plans", variant: "filled" };
    }
    // PENDING: nothing to buy until this order is reviewed.
    return { label: t("browse_library"), href: "/shop", variant: "light" };
  }, [order.status, userId, t]);

  return { primaryAction };
};

export default useContainer;
