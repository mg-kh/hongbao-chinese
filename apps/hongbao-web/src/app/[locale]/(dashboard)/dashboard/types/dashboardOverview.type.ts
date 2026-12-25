import { TDashboardStat } from "@/app/[locale]/(dashboard)/dashboard/types/common.type";

export type TDashboardStats = {
  totalStudents: TDashboardStat;
  /** Published courses. */
  activeCourses: TDashboardStat;
  /** Approved order revenue in the last `periodDays`. */
  revenue: TDashboardStat;
  pendingPurchases: TDashboardStat;
};

/** Published items in one category, sorted by count (largest first). */
export type TCategoryBreakdown = {
  category: string;
  count: number;
};

export type TTopCourse = {
  id: string;
  title: string;
  /** Users who finished at least one of the course's videos. */
  learners: number;
};

/** GET /dashboard/overview */
export type TDashboardOverviewRes = {
  /** Length of the window every deltaPct compares against. */
  periodDays: number;
  currency: string;
  stats: TDashboardStats;
  courseCategoryBreakdown: TCategoryBreakdown[];
  flashcardCategoryBreakdown: TCategoryBreakdown[];
  mockTestCategoryBreakdown: TCategoryBreakdown[];
  topCourses: TTopCourse[];
};
