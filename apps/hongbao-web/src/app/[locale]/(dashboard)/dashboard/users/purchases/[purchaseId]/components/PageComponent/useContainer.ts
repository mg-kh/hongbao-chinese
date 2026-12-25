import usePurchaseActions from "@/app/[locale]/(dashboard)/dashboard/users/purchases/hooks/usePurchaseActions";
import {
  TPurchaseDetail,
  TPurchaseStatus,
} from "@/app/[locale]/(dashboard)/dashboard/users/purchases/types/purchases.type";
import {
  PURCHASES_APPROVED,
  PURCHASES_PENDING,
  PURCHASES_REJECTED,
} from "@/constants/DashboardRoutes";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { money, toPurchaseCardOrder } from "@/utils/purchaseOrder";
import { format, formatDistanceToNow } from "date-fns";
import { useParams } from "next/navigation";
import { useMemo } from "react";

/** The list each status lives in - where "back" goes. */
const listByStatus: Record<TPurchaseStatus, { label: string; href: string }> = {
  PENDING: { label: "Pending List", href: PURCHASES_PENDING },
  APPROVED: { label: "Approved", href: PURCHASES_APPROVED },
  CANCELLED: { label: "Rejected", href: PURCHASES_REJECTED },
};

const fullDate = (value: string) => format(value, "dd MMM yyyy, hh:mm:ss a");
const ago = (value: string) =>
  formatDistanceToNow(new Date(value), { addSuffix: true });

const useContainer = () => {
  const { purchaseId } = useParams<{ purchaseId: string }>();

  const {
    data: purchase,
    isLoading,
    isError,
  } = useApiQuery<{ data: TPurchaseDetail }, TPurchaseDetail>({
    url: `dashboard/purchases/${purchaseId}`,
    key: ["purchase-detail", purchaseId],
    enabled: !!purchaseId,
    select: (res) => res?.data,
  });

  const { confirmApprove, confirmReject, busyId } = usePurchaseActions();

  const order = useMemo(
    () => (purchase ? toPurchaseCardOrder(purchase) : null),
    [purchase],
  );

  const timeline = useMemo(() => {
    if (!purchase) return [];
    const steps = [
      {
        label: "Ordered",
        at: fullDate(purchase.createdAt),
        ago: ago(purchase.createdAt),
      },
    ];
    if (purchase.paidAt) {
      steps.push({
        label: "Approved",
        at: fullDate(purchase.paidAt),
        ago: ago(purchase.paidAt),
      });
    }
    if (purchase.status === "CANCELLED") {
      // No dedicated timestamp; the reject is the last write to the order.
      steps.push({
        label: "Rejected",
        at: fullDate(purchase.updatedAt),
        ago: ago(purchase.updatedAt),
      });
    }
    return steps;
  }, [purchase]);

  const itemRows = useMemo(() => {
    if (!purchase || !order) return [];
    return order.items.map((item, index) => {
      const raw = purchase.items[index];
      return {
        item,
        checkoutName:
          raw && raw.productName !== item.title ? raw.productName : undefined,
        lineTotal: money(item.lineTotal, order.currency),
        unitBreakdown:
          raw && item.quantity > 1
            ? `${money(raw.price, order.currency)} × ${item.quantity}`
            : undefined,
        promoCode: item.promoCode ? { code: item.promoCode.code } : undefined,
        promotion: item.promotion
          ? {
              name: item.promotion.name,
              // List price of the line, struck through above what was paid.
              listTotal: money(
                item.lineTotal + item.promotion.discount,
                order.currency,
              ),
            }
          : undefined,
        netTotal:
          item.promoCode && item.promoCode.discount > 0
            ? money(item.lineTotal - item.promoCode.discount, order.currency)
            : undefined,
      };
    });
  }, [purchase, order]);

  // List price - promotion - promo code = total. `subtotal` is already after
  // promotions, so their savings are added back for the list price.
  const promotionTotal = order
    ? order.items.reduce((sum, i) => sum + (i.promotion?.discount ?? 0), 0)
    : 0;
  const promoCodeTotal = order ? Math.max(order.subtotal - order.total, 0) : 0;
  const totals = order
    ? {
        subtotal: money(order.subtotal + promotionTotal, order.currency),
        promotion:
          promotionTotal > 0
            ? `-${money(promotionTotal, order.currency)}`
            : undefined,
        discount:
          promoCodeTotal > 0
            ? `-${money(promoCodeTotal, order.currency)}`
            : undefined,
        total: money(order.total, order.currency),
        hasDiscount: promotionTotal > 0 || promoCodeTotal > 0,
      }
    : null;

  return {
    purchase,
    itemRows,
    totals,
    isLoading,
    isError,
    list: listByStatus[purchase?.status ?? "PENDING"],
    timeline,
    isPending: purchase?.status === "PENDING",
    // Orders from before subscriptions sold single products, which grant
    // nothing any more: the API refuses to approve them.
    canApprove: !!purchase && purchase.items.every((i) => !!i.planId),
    isBusy: !!purchase && busyId === purchase.id,
    handleApprove: () => purchase && confirmApprove(purchase),
    handleReject: () => purchase && confirmReject(purchase),
  };
};

export default useContainer;
