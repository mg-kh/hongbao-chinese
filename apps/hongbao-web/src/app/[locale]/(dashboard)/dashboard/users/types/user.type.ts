import { TDiscountType } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";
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
  items: { productName: string }[];
};

/** A promo code given to the user, with how often they have redeemed it. */
export type TUserPromoCode = {
  id: string;
  code: string;
  discountType: TDiscountType;
  discountValue: number;
  perUserLimit: number | null;
  isActive: boolean;
  expiresAt: string | null;
  assignedAt: string;
  usedCount: number;
};

/** `GET dashboard/users/:id` */
export type TDashboardUserDetail = Omit<TDashboardUserRes, "_count"> & {
  clerkId: string;
  enrollments: TUserEnrollment[];
  purchases: TUserPurchase[];
  promoCodes: TUserPromoCode[];
  /** Times the user has redeemed any promo code. */
  redeemedCount: number;
};
