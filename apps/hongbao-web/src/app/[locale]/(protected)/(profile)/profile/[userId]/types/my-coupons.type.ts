import { TDiscountType } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-coupons/types/coupon.type";

export type TMyCouponStatus =
  | "AVAILABLE"
  | "UPCOMING"
  | "USED"
  | "EXPIRED"
  | "INACTIVE"
  | "SOLD_OUT";

/** `GET coupon/my-coupons` - one coupon given to the signed-in user. */
export type TMyCoupon = {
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
  status: TMyCouponStatus;
  courses: { id: string; title: string }[];
  mockTests: { id: string; title: string }[];
  flashcards: { id: string; name: string }[];
};
