export type TDiscountType = "PERCENTAGE" | "FIXED";

export type TPromoCodeRes = {
  id: string;
  code: string;
  description: string | null;
  discountType: TDiscountType;
  discountValue: number;
  usageLimit: number | null;
  perUserLimit: number | null;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt?: string;
  /** Plans the code is limited to; empty = every plan. */
  plans: { id: string; name: string }[];
};
