import { TUserSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";

export type TDashboardSubscription = TUserSubscription & {
  user: { id: string; name: string; email: string; imageUrl: string | null };
};

/** `GET dashboard/users/subscriptions` - one page of the filtered list. */
export type TDashboardSubscriptionPage = {
  items: TDashboardSubscription[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};
