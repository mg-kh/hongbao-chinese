import type { DiscountType } from "@repo/shared";

export type TMyPromoCodeStatus =
  "AVAILABLE" | "UPCOMING" | "USED" | "EXPIRED" | "INACTIVE" | "SOLD_OUT";

/** `GET promo-code/my-promo-codes` - one promo code given to the signed-in user. */
export type TMyPromoCode = {
  id: string;
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: number;
  perUserLimit: number | null;
  timesUsed: number;
  startsAt: string | null;
  expiresAt: string | null;
  assignedAt: string;
  status: TMyPromoCodeStatus;
  /** Plans it is limited to; empty = every plan. */
  plans: { id: string; name: string }[];
};
