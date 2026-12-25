import type { DiscountType } from "@repo/shared";
import { atomWithStorage } from "jotai/utils";

/** Promo code applied to a plan, as returned by `promo-code/apply`. */
export type TAppliedPromoCode = {
  promoCodeId: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
};

/**
 * Promo code applied to each plan, keyed by plan id. Applying one reserves a
 * use on the server, so it is remembered until the order is placed or the
 * code is removed.
 */
export const appliedPromoCodesAtom = atomWithStorage<
  Record<string, TAppliedPromoCode>
>("hongbao-applied-promo-codes", {}, undefined, { getOnInit: true });
