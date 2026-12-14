import { TDiscountType } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";

export type TMyPromoCodeStatus =
  "AVAILABLE" | "UPCOMING" | "USED" | "EXPIRED" | "INACTIVE" | "SOLD_OUT";

/** `GET promo-code/my-promo-codes` - one promo code given to the signed-in user. */
export type TMyPromoCode = {
  id: string;
  code: string;
  description: string | null;
  discountType: TDiscountType;
  discountValue: number;
  perUserLimit: number | null;
  timesUsed: number;
  startsAt: string | null;
  expiresAt: string | null;
  assignedAt: string;
  status: TMyPromoCodeStatus;
  courses: { id: string; title: string }[];
  mockTests: { id: string; title: string }[];
  flashcards: { id: string; name: string }[];
};
