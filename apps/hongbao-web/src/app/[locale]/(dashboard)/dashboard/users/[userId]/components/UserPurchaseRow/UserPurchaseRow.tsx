import PurchaseStatusBadge from "@/app/[locale]/(dashboard)/dashboard/users/purchases/components/PurchaseStatusBadge/PurchaseStatusBadge";
import { TUserPurchase } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { PURCHASE_DETAIL } from "@/constants/DashboardRoutes";
import { Link } from "@/i18n/navigation";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { money } from "@/utils/purchaseOrder";
import { Text } from "@mantine/core";
import { memo } from "react";

interface Props {
  purchase: TUserPurchase;
}

/** One order of the user; links to the purchase detail page. */
const UserPurchaseRow: React.FC<Props> = ({ purchase }) => (
  <Link
    href={PURCHASE_DETAIL(purchase.id)}
    className="-mx-2 flex flex-wrap items-center justify-between gap-2 rounded-md px-2 py-2.5 hover:bg-gray-50"
  >
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <Text size="sm" fw={600} c="gray.8" className="font-mono!">
          {purchase.orderNo}
        </Text>
        <PurchaseStatusBadge status={purchase.status} />
      </div>
      <Text size="xs" c="gray.5" lineClamp={1}>
        {purchase.items.map((i) => i.productName).join(", ") || "-"}
      </Text>
    </div>
    <div className="flex shrink-0 flex-col items-end gap-0.5">
      <Text size="sm" fw={700} c="gray.8">
        {money(purchase.totalAmount, purchase.currency)}
      </Text>
      <Text size="xs" c="gray.5">
        {formatBlogDate(purchase.createdAt)}
      </Text>
    </div>
  </Link>
);

// Memoized: the page re-renders when the assign dialog opens or closes.
export default memo(UserPurchaseRow);
