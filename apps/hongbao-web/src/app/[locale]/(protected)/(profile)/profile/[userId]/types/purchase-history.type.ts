/**
 * Purchase history types. `TMyPurchase*` mirror the raw
 * `purchase/my-purchases` response; `TPurchaseOrder` / `TOrderItem` are the
 * normalised shapes the page components render (see
 * `purchase-history/hooks/usePurchaseOrders.ts`).
 */

import type {
  TPurchaseCardItem,
  TPurchaseCardOrder,
} from "@/types/purchase-order.type";
import type { OrderStatus } from "@repo/shared";

/**
 * Order status as recorded: PENDING = awaiting review, APPROVED = payment
 * confirmed, CANCELLED = declined by an admin.
 */
export type TOrderStatus = OrderStatus;

/* ---------------- API response ---------------- */

export type TMyPurchaseItem = {
  id: string;
  purchaseId: string;
  courseId: string | null;
  mockTestId: string | null;
  flashcardId: string | null;
  /** Set on subscription orders; older ones carry a product id. */
  planId: string | null;
  productName: string;
  /** Line price in the order's currency. */
  price: number;
  durationMonths: number | null;
  durationDays: number | null;
  quantity: number;
  /** Promo code used on this line at checkout, if any. */
  promoCodeCode: string | null;
  /** Amount the promo code took off `price`. */
  promoCodeDiscount: number;
  createdAt: string;
  course: { id: string; title: string } | null;
  mockTest: { id: string; title: string } | null;
  flashcard: { id: string; name: string } | null;
  plan: { id: string; name: string } | null;
};

export type TMyPurchase = {
  id: string;
  userId: string;
  orderNo: string;
  /** DB status (PENDING / APPROVED / CANCELLED). */
  status: TOrderStatus;
  totalAmount: number;
  currency: string;
  paymentType: string;
  transactionNo: string;
  createdAt: string;
  paidAt: string | null;
  /** Admin's reason, set when the order was rejected (CANCELLED). */
  rejectReason: string | null;
  updatedAt: string;
  items: TMyPurchaseItem[];
};

export type TMyPurchaseRes = {
  items: TMyPurchase[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
  /** Orders per status tab within the date range (ignores `status`). */
  counts: Record<OrderFilter, number>;
};

/* ---------------- UI shape ---------------- */

/** One order line - the shared purchase card's item shape. */
export type TOrderItem = TPurchaseCardItem;

/** The shared card's order plus the customer-facing lifecycle fields. */
export type TPurchaseOrder = TPurchaseCardOrder & {
  status: TOrderStatus;
  /** ISO timestamp the payment was confirmed; null until then. */
  paidAt: string | null;
  /** ISO timestamp of the last status change. */
  updatedAt: string;
};

/** Status buckets the list can be narrowed to. */
export type OrderFilter = "ALL" | TOrderStatus;
