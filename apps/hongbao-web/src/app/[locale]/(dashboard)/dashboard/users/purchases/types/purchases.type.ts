export type TPurchaseStatus = "PENDING" | "APPROVED" | "CANCELLED";

/**
 * Every new line is a subscription plan. The product ids and `durationDays`
 * are only set on orders from before subscriptions.
 */
export type TPurchaseItem = {
  id: string;
  purchaseId: string;
  planId: string | null;
  courseId: string | null;
  mockTestId: string | null;
  flashcardId: string | null;
  /** Snapshot of the product name at checkout. */
  productName: string;
  price: number;
  /** Older product lines only; `null` meant lifetime access. */
  durationDays: number | null;
  /** Months of access a plan line adds. */
  durationMonths: number | null;
  quantity: number;
  /** Promo code used on this line at checkout, if any. */
  promoCodeCode: string | null;
  /** Amount the promo code took off `price`. */
  promoCodeDiscount: number;
  /** Promotion live at checkout (name snapshot); `price` is already the promo price. */
  promotionId: string | null;
  promotionName: string | null;
  /** What the promotion took off the list price of this line. */
  promotionDiscount: number;
  createdAt: string;
  course: { id?: string; title: string } | null;
  mockTest: { id?: string; title: string } | null;
  flashcard: { id?: string; name: string } | null;
  plan: { id?: string; name: string } | null;
};

export type TPurchase = {
  id: string;
  userId: string;
  orderNo: string;
  status: TPurchaseStatus;
  totalAmount: number;
  currency: string;
  /** Bank account paid to; `null` if it was deleted. */
  bankAccountId: string | null;
  /** Bank name snapshot taken at checkout - display only. */
  paymentType: string | null;
  transactionNo: string | null;
  /** Payment slip uploaded at checkout; `null` for orders placed before it was required. */
  paymentScreenshotUrl: string | null;
  createdAt: string;
  paidAt: string | null;
  /** Set when an admin rejected the order (status CANCELLED). */
  rejectReason: string | null;
  updatedAt: string;
  user: { name: string };
  items: TPurchaseItem[];
};

/** `GET dashboard/purchases/:id` - a purchase with the full customer record. */
export type TPurchaseDetail = Omit<TPurchase, "user"> & {
  user: { id: string; name: string; email: string; imageUrl: string | null };
};

export type TPurchaseRes = {
  items: TPurchase[];
  limit: number;
  page: number;
  total: number;
  totalPage: number;
};
