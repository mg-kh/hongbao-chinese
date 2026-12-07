import { z } from "zod";
import { PaginationQuerySchema } from "../common.js";
import { ProductType, Role } from "../enums.js";

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

/**
 * Dashboard user list: search matches the exact id, or name / email
 * (case-insensitive, partial).
 * Dates are inclusive UTC calendar days on the user's `createdAt` (join date).
 */
export const FilterDashboardUserSchema = PaginationQuerySchema.extend({
  search: z.string().trim().nullish(),
  role: z.enum(Role).nullish(),
  start_date: IsoDate.nullish(),
  end_date: IsoDate.nullish(),
});
export type FilterDashboardUserQuery = z.input<
  typeof FilterDashboardUserSchema
>;

/**
 * Dashboard enrollment list status. ACTIVE = APPROVED and not past expiredAt
 * (or lifetime); EXPIRED also covers APPROVED rows whose expiredAt has passed.
 */
export const DashboardEnrollmentStatus = {
  ACTIVE: "ACTIVE",
  EXPIRED: "EXPIRED",
  PENDING: "PENDING",
} as const;
export type DashboardEnrollmentStatus =
  (typeof DashboardEnrollmentStatus)[keyof typeof DashboardEnrollmentStatus];

/**
 * Dashboard enrollment list. `type` limits to one product kind; `productId`
 * to one course / mock test / flashcard. Search matches the exact user id or
 * the user's name / email (case-insensitive, partial). Omitted status = all.
 */
export const FilterDashboardEnrollmentSchema = PaginationQuerySchema.extend({
  search: z.string().trim().nullish(),
  type: z
    .enum([ProductType.COURSE, ProductType.MOCK_TEST, ProductType.FLASHCARD])
    .nullish(),
  productId: z.string().trim().nullish(),
  status: z.enum(DashboardEnrollmentStatus).nullish(),
});
export type FilterDashboardEnrollmentQuery = z.input<
  typeof FilterDashboardEnrollmentSchema
>;

/** Dashboard: give one or more coupons to a user. Already-held ones are skipped. */
export const AssignUserCouponsSchema = z.object({
  couponIds: z.array(z.string().min(1)).min(1),
});
export type AssignUserCouponsRequest = z.input<typeof AssignUserCouponsSchema>;
