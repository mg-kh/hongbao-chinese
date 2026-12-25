"use client";

import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseOrderList/useContainer";
import { TPurchase } from "@/app/[locale]/(dashboard)/dashboard/users/purchases/types/purchases.type";
import CustomTable from "@/components/CustomTable/CustomTable";
import { Group, Text, Tooltip } from "@mantine/core";
import { SealPercentIcon, TicketIcon } from "@phosphor-icons/react";

interface Props {
  rows: TPurchase[];
  isLoading?: boolean;
  /** Filters / search bar shown above the table. */
  header?: React.ReactNode;
  /** Pagination shown below the table. */
  footer?: React.ReactNode;
  emptyLabel?: string;
  /** Rows before this page, for the "No." column: `(page - 1) * limit`. */
  noOffset?: number;
}

/** Purchases table; clicking a row opens the purchase detail page. */
const PurchaseOrderList: React.FC<Props> = ({
  rows,
  isLoading,
  header,
  footer,
  emptyLabel = "No orders found",
  noOffset = 0,
}) => {
  const {
    openDetail,
    formatTotal,
    formatOrderedAt,
    formatOrderedAgo,
    getUsedPromoCodes,
    getPromotionNames,
  } = useContainer();

  const columns = [
    {
      id: "orderNo",
      header: "Order No",
      element: (p: TPurchase) => {
        const usedPromoCodes = getUsedPromoCodes(p);
        const promotionNames = getPromotionNames(p);
        return (
          <Group gap={6} wrap="nowrap">
            <Text
              size="sm"
              fw={700}
              className="font-mono! tracking-tight! whitespace-nowrap! text-gray-900!"
            >
              {p.orderNo}
            </Text>
            {promotionNames.length > 0 && (
              <Tooltip
                label={`Promotion: ${promotionNames.join(", ")}`}
                withArrow
                withinPortal
              >
                <span
                  aria-label={`Promotion applied: ${promotionNames.join(", ")}`}
                  className="inline-flex shrink-0 items-center justify-center rounded-full bg-hongbao-red-50 p-1 text-hongbao-red-600 dark:text-night-red"
                >
                  <SealPercentIcon size={14} weight="fill" />
                </span>
              </Tooltip>
            )}
            {usedPromoCodes.length > 0 && (
              <Tooltip
                label={`Promo code: ${usedPromoCodes.join(", ")}`}
                withArrow
                withinPortal
              >
                <span
                  aria-label={`Promo code used: ${usedPromoCodes.join(", ")}`}
                  className="inline-flex shrink-0 items-center justify-center rounded-full bg-hongbao-gold-50 p-1 text-hongbao-gold-700"
                >
                  <TicketIcon size={14} weight="fill" />
                </span>
              </Tooltip>
            )}
          </Group>
        );
      },
    },
    {
      id: "customer",
      header: "Customer",
      element: (p: TPurchase) => (
        <Text size="sm" fw={600} c="gray.8" lineClamp={1}>
          {p.user?.name || "-"}
        </Text>
      ),
    },
    {
      id: "items",
      header: "Plan",
      element: (p: TPurchase) => (
        <div>
          <Text size="sm" c="gray.8" lineClamp={1}>
            {p.items.map((i) => i.productName).join(", ") || "-"}
          </Text>
          {/* Orders from before subscriptions sold products one by one. */}
          {p.items.some((i) => !i.planId) && (
            <Text size="xs" c="gray.5">
              Old product order
            </Text>
          )}
        </div>
      ),
    },
    {
      id: "paymentType",
      header: "Payment Type",
      element: (p: TPurchase) => (
        <Text size="sm" c="gray.8" className="whitespace-nowrap!">
          {p.paymentType || "-"}
        </Text>
      ),
    },
    {
      id: "ordered",
      header: "Ordered",
      element: (p: TPurchase) => (
        <div className="whitespace-nowrap">
          <Text size="sm" c="gray.8">
            {formatOrderedAt(p)}
          </Text>
          <Text size="xs" c="gray.5">
            {formatOrderedAgo(p)}
          </Text>
        </div>
      ),
    },
    {
      id: "total",
      header: "Total",
      headerClass: "text-right!",
      columnClass: "text-right!",
      element: (p: TPurchase) => (
        <Text
          size="sm"
          fw={800}
          c="var(--hb-accent-strong)"
          className="whitespace-nowrap! tabular-nums!"
        >
          {formatTotal(p)}
        </Text>
      ),
    },
  ];

  return (
    <CustomTable<TPurchase>
      header={header}
      footer={footer}
      rows={rows}
      columns={columns}
      isLoading={isLoading}
      emptyLabel={emptyLabel}
      noOffset={noOffset}
      onTableRowClick={openDetail}
    />
  );
};

export default PurchaseOrderList;
