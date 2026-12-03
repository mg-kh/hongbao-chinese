import { TDiscountType } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-coupons/types/coupon.type";
import { TPurchaseStatus } from "@/app/[locale]/(dashboard)/dashboard/users/purchases/types/purchases.type";
import { EnrollmentStatus, Role } from "@repo/shared";

export type TDashboardUserRes = {
  id: string;
  name: string;
  email: string;
  role: Role;
  imageUrl: string | null;
  createdAt: string;
  _count: { enrollments: number; purchases: number };
};

/** `GET dashboard/users` - one page of the filtered list. */
export type TDashboardUserPage = {
  items: TDashboardUserRes[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

type TProductRef = { id: string; title: string } | null;

export type TUserEnrollment = {
  id: string;
  status: EnrollmentStatus;
  orderNo: string;
  startedAt: string | null;
  expiredAt: string | null;
  createdAt: string;
  course: TProductRef;
  mockTest: TProductRef;
  flashcard: { id: string; name: string } | null;
};

export type TUserPurchase = {
  id: string;
  orderNo: string;
  status: TPurchaseStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  items: { id: string; productName: string }[];
};

/** A coupon given to the user, with how often they have redeemed it. */
export type TUserCoupon = {
  id: string;
  code: string;
  description: string | null;
  discountType: TDiscountType;
  discountValue: number;
  perUserLimit: number | null;
  isActive: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  assignedAt: string;
  usedCount: number;
};

/** `GET dashboard/users/:id` */
export type TDashboardUserDetail = Omit<TDashboardUserRes, "_count"> & {
  clerkId: string;
  enrollments: TUserEnrollment[];
  purchases: TUserPurchase[];
  coupons: TUserCoupon[];
  _count: { enrollments: number; purchases: number; couponRedemptions: number };
};
