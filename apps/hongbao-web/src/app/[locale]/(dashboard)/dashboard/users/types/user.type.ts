import { TDiscountType } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";
import { TPurchaseStatus } from "@/app/[locale]/(dashboard)/dashboard/users/purchases/types/purchases.type";
import { Role } from "@repo/shared";

export type TDashboardUserRes = {
  id: string;
  name: string;
  email: string;
  role: Role;
  imageUrl: string | null;
  createdAt: string;
  subscription: { expiredAt: string } | null;
  _count: { purchases: number };
};

/** `GET dashboard/users` - one page of the filtered list. */
export type TDashboardUserPage = {
  items: TDashboardUserRes[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

export type TUserSubscription = {
  id: string;
  /** Order that last extended it; `ADMIN-...` when an admin granted it. */
  orderNo: string;
  startedAt: string;
  expiredAt: string;
  plan: { id: string; name: string } | null;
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
export type TDashboardUserDetail = Omit<
  TDashboardUserRes,
  "_count" | "subscription"
> & {
  clerkId: string;
  subscription: TUserSubscription | null;
  purchases: TUserPurchase[];
  promoCodes: TUserPromoCode[];
  /** Times the user has redeemed any promo code. */
  redeemedCount: number;
};
