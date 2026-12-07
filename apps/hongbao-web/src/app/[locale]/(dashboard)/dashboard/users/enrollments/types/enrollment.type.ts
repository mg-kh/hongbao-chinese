import { TUserEnrollment } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";

export type TDashboardEnrollment = TUserEnrollment & {
  user: { id: string; name: string; email: string; imageUrl: string | null };
};

/** `GET dashboard/users/enrollments` - one page of the filtered list. */
export type TDashboardEnrollmentPage = {
  items: TDashboardEnrollment[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};
