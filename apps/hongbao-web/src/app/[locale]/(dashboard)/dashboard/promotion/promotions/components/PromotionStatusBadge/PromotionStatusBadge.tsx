import { Badge } from "@mantine/core";
import type { PromotionStatus } from "@repo/shared";
import React from "react";
import { STATUS_META } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

interface Props {
  status: PromotionStatus;
  size?: "sm" | "md";
}

const PromotionStatusBadge: React.FC<Props> = ({ status, size = "sm" }) => {
  const meta = STATUS_META[status];
  return (
    <Badge color={meta.color} variant="light" size={size} radius="xl">
      {meta.label}
    </Badge>
  );
};

export default PromotionStatusBadge;
