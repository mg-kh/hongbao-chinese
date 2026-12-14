import { TDiscountType } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";

/** Promo code applied to a single cart line, as returned by `promo-code/apply`. */
export type TAppliedPromoCode = {
  promoCodeId: string;
  code: string;
  discountType: TDiscountType;
  discountValue: number;
};

/** Amount taken off `subtotal` by `promoCode`, clamped to the subtotal. */
export const getPromoCodeDiscount = (
  promoCode: TAppliedPromoCode | null,
  subtotal: number,
): number => {
  if (!promoCode || subtotal <= 0) return 0;
  const raw =
    promoCode.discountType === "PERCENTAGE"
      ? (subtotal * promoCode.discountValue) / 100
      : promoCode.discountValue;
  return Math.min(Math.round(raw), subtotal);
};
