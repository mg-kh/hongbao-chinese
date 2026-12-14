import { Text } from "@mantine/core";
import type { PromotionDetail } from "@repo/shared";
import React from "react";
import PromotionStatusBadge from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/components/PromotionStatusBadge/PromotionStatusBadge";
import {
  discountLabel,
  PROMOTION_TYPE_LABEL,
  windowLabel,
} from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

interface Props {
  promotion: PromotionDetail;
}

/** Name, status, discount and schedule at the top of the promotion page. */
const PromotionSummary: React.FC<Props> = ({ promotion }) => {
  const facts = [
    { label: "Type", value: PROMOTION_TYPE_LABEL[promotion.discountType] },
    { label: "Discount", value: discountLabel(promotion) },
    { label: "Schedule", value: windowLabel(promotion) },
    { label: "Products", value: String(promotion.items.length) },
  ];
  return (
    <div className="rounded-lg border border-gray-200 bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Text fw={700} size="lg">
          {promotion.name}
        </Text>
        <PromotionStatusBadge status={promotion.status} size="md" />
      </div>
      {promotion.description && (
        <Text size="sm" c="dimmed" mt={4}>
          {promotion.description}
        </Text>
      )}
      <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              {f.label}
            </dt>
            <dd className="text-sm font-medium text-gray-800">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default PromotionSummary;
