/**
 * Shared purchase-order card types, used by the customer purchase history and
 * the dashboard purchases lists (pending / approved / rejected).
 */

/** Item fields both `purchase/my-purchases` and `dashboard/purchases/*` return. */
export type TRawPurchaseItem = {
  id: string;
  courseId: string | null;
  mockTestId: string | null;
  flashcardId?: string | null;
  /** Set on subscription orders; older orders carry a product id instead. */
  planId?: string | null;
  /** Snapshot of the product name at checkout. */
  productName: string;
  price: number;
  /** Months of a subscription line, 30 days each. */
  durationMonths?: number | null;
  /** Older product lines only; `null` meant lifetime access. */
  durationDays: number | null;
  quantity: number;
  /** Promo code used on this line at checkout, if any. */
  promoCodeCode?: string | null;
  /** Amount the promo code took off `price`. */
  promoCodeDiscount?: number;
  /** Promotion live at checkout (name snapshot); `price` is already the promo price. */
  promotionId?: string | null;
  promotionName?: string | null;
  /** What the promotion took off the list price of this line. */
  promotionDiscount?: number;
  course: { title: string } | null;
  mockTest: { title: string } | null;
  flashcard?: { name: string } | null;
  plan?: { name: string } | null;
};

/** Purchase fields both endpoints return. */
export type TRawPurchase = {
  id: string;
  orderNo: string;
  createdAt: string;
  currency: string;
  totalAmount: number;
  /** Bank account paid to; `null` if it was deleted. */
  bankAccountId?: string | null;
  /** Bank name snapshot taken at checkout - display only. */
  paymentType: string | null;
  transactionNo: string | null;
  rejectReason?: string | null;
  items: TRawPurchaseItem[];
};

export type TPurchaseCardItemType =
  "plan" | "course" | "mock-test" | "flashcard";

export const PURCHASE_ITEM_TYPE_LABEL: Record<TPurchaseCardItemType, string> = {
  plan: "Subscription",
  course: "Course",
  "mock-test": "Mock Test",
  flashcard: "Flashcard",
};

export type TPurchaseCardItem = {
  /** Order line id - unique within the order. */
  id: string;
  /** The plan (or, on older orders, the product) the line is for. */
  productId: string | null;
  type: TPurchaseCardItemType;
  title: string;
  /** Months of a subscription line; `null` on older product lines. */
  durationMonths: number | null;
  /** Access length of older product lines; `null` means lifetime. */
  durationDays: number | null;
  quantity: number;
  /** Line total (price × quantity) - after any promotion, before any promo code. */
  lineTotal: number;
  /** Promotion live at checkout; `discount` is off the whole line. */
  promotion: { name: string; discount: number } | null;
  /** Promo code applied to this line at checkout. */
  promoCode: { code: string; discount: number } | null;
};

/** What the card renders - normalised from a raw purchase. */
export type TPurchaseCardOrder = {
  id: string;
  /** Customer-facing order number, e.g. "HB-20261025-E8B33554". */
  reference: string;
  /** ISO timestamp the order was submitted. */
  createdAt: string;
  currency: string;
  /** Sum of line totals. */
  subtotal: number;
  /** What the customer was charged. */
  total: number;
  paymentType: string | null;
  transactionNo: string | null;
  /** Admin's reason when the order was rejected. */
  rejectReason: string | null;
  items: TPurchaseCardItem[];
};
