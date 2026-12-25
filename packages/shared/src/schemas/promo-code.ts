import { z } from "zod";
import { DiscountType } from "../enums.js";

export const CreatePromoCodeSchema = z.object({
  code: z
    .string()
    .min(1)
    .max(50)
    .transform((v) => v.trim().toUpperCase()),
  description: z.string().nullish(),
  discountType: z.enum(DiscountType).default(DiscountType.PERCENTAGE),
  discountValue: z.number().positive(),
  usageLimit: z.number().int().positive().nullish(),
  perUserLimit: z.number().int().positive().default(1).nullish(),
  isActive: z.boolean().default(true),
  startsAt: z.iso.datetime({ offset: true }).nullish(),
  expiresAt: z.iso.datetime({ offset: true }).nullish(),
  /** Plans the code is limited to; empty = every plan. */
  planIds: z.array(z.string().min(1)).default([]),
});
export type CreatePromoCodeRequest = z.input<typeof CreatePromoCodeSchema>;

// `.partial()` still applies defaults, so omitted fields must stay omitted:
// otherwise switching a code on or off would also clear its plans.
export const UpdatePromoCodeSchema = z
  .object({
    ...CreatePromoCodeSchema.shape,
    discountType: z.enum(DiscountType),
    perUserLimit: z.number().int().positive().nullish(),
    isActive: z.boolean(),
    planIds: z.array(z.string().min(1)),
  })
  .partial();
export type UpdatePromoCodeRequest = z.input<typeof UpdatePromoCodeSchema>;

export const UseClientPromoCodeSchema = z.object({
  code: z
    .string()
    .min(1)
    .transform((v) => v.trim().toUpperCase()),
  planId: z.string().min(1),
});
export type UseClientPromoCodeRequest = z.input<
  typeof UseClientPromoCodeSchema
>;

/** Amount a promo code takes off `price`, in whole MMK, never more than it. */
export const promoCodeDiscount = (
  promoCode: { discountType: DiscountType; discountValue: number },
  price: number,
): number => {
  if (price <= 0) return 0;
  const raw =
    promoCode.discountType === DiscountType.PERCENTAGE
      ? (price * promoCode.discountValue) / 100
      : promoCode.discountValue;
  return Math.min(Math.round(raw), price);
};
