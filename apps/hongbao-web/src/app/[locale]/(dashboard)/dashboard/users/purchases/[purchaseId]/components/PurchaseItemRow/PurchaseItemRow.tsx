import PurchaseItemIcon from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseItemIcon/PurchaseItemIcon";
import {
  PURCHASE_ITEM_TYPE_LABEL,
  TPurchaseCardItem,
} from "@/types/purchase-order.type";
import { durationLabel } from "@/utils/purchaseOrder";
import { Text } from "@mantine/core";
import { SealPercentIcon, TicketIcon } from "@phosphor-icons/react";

interface Props {
  item: TPurchaseCardItem;
  /** Name captured at checkout, shown when it differs from the live title. */
  checkoutName?: string;
  lineTotal: string;
  /** "5,000 MMK × 2" - only for quantity > 1. */
  unitBreakdown?: string;
  /** Promo code used on this line. */
  promoCode?: { code: string };
  /** Line total after the promo code; set only when a promo code reduced it. */
  netTotal?: string;
  /** Promotion live at checkout, with the line's list price before it. */
  promotion?: { name: string; listTotal: string };
}

/** One order line on the purchase detail page. */
const PurchaseItemRow: React.FC<Props> = ({
  item,
  checkoutName,
  lineTotal,
  unitBreakdown,
  promoCode,
  netTotal,
  promotion,
}) => {
  return (
    <div className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-start gap-2.5">
        <PurchaseItemIcon type={item.type} />
        <div className="flex min-w-0 flex-col gap-1">
          <Text size="sm" fw={600} c="gray.9" lh="var(--hb-lh-tight)">
            {item.title}
          </Text>
          {checkoutName && (
            <Text size="xs" c="gray.5">
              At checkout: {checkoutName}
            </Text>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-600">
              {PURCHASE_ITEM_TYPE_LABEL[item.type]}
            </span>
            <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-600">
              {durationLabel(item.durationDays, item.durationMonths)}
            </span>
            {item.productId ? (
              <Text size="11px" c="gray.5" className="font-mono! select-all!">
                {item.productId}
              </Text>
            ) : (
              <Text size="11px" c="gray.5" fs="italic">
                Product deleted
              </Text>
            )}
          </div>
          {promotion && (
            <div className="flex items-center gap-1 text-hongbao-red-600 dark:text-night-red">
              <SealPercentIcon size={12} weight="fill" className="shrink-0!" />
              <Text size="xs" fw={600} c="inherit">
                Promotion{" "}
                <span className="font-semibold">{promotion.name}</span>
              </Text>
            </div>
          )}
          {promoCode && (
            <div className="flex items-center gap-1 text-[var(--hb-accent-text)]">
              <TicketIcon size={12} weight="fill" className="shrink-0!" />
              <Text size="xs" fw={600} c="inherit">
                Promo code{" "}
                <span className="font-mono select-all">{promoCode.code}</span>
              </Text>
            </div>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end">
        {/* What the line would have cost without the promotion. */}
        {promotion && (
          <Text size="xs" c="gray.5" td="line-through">
            {promotion.listTotal}
          </Text>
        )}
        <Text size="sm" fw={700} c="gray.8">
          {netTotal ?? lineTotal}
        </Text>
        {unitBreakdown && (
          <Text size="xs" c="gray.5">
            {unitBreakdown}
          </Text>
        )}
      </div>
    </div>
  );
};

export default PurchaseItemRow;
