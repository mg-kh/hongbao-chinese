import { useDisclosure } from "@mantine/hooks";
import { TPurchaseCardOrder } from "@/types/purchase-order.type";
import { useTranslations } from "next-intl";

const useContainer = (order: TPurchaseCardOrder) => {
  const [expanded, { toggle }] = useDisclosure(false);
  const t = useTranslations("Shared.PurchaseOrderCard");

  /** "KBZPAY · Txn 123456", or a placeholder when nothing was recorded. */
  const payment =
    [
      order.paymentType?.toUpperCase(),
      order.transactionNo && t("txn", { number: order.transactionNo }),
    ]
      .filter(Boolean)
      .join(" · ") || t("no_payment_info");

  // List price - promotion - promo code = total. `subtotal` is already after
  // promotions, so their savings are added back for the list price.
  const promotionTotal = order.items.reduce(
    (sum, item) => sum + (item.promotion?.discount ?? 0),
    0,
  );
  const promoCodeTotal = Math.max(order.subtotal - order.total, 0);

  return {
    expanded,
    toggle,
    payment,
    listTotal: order.subtotal + promotionTotal,
    promotionTotal,
    promoCodeTotal,
    hasDiscount: promotionTotal > 0 || promoCodeTotal > 0,
  };
};

export default useContainer;
