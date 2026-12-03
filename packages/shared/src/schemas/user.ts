import { z } from "zod";
import { PaginationQuerySchema } from "../common.js";
import { Role } from "../enums.js";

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

/** Dashboard: give one or more coupons to a user. Already-held ones are skipped. */
export const AssignUserCouponsSchema = z.object({
  couponIds: z.array(z.string().min(1)).min(1),
});
export type AssignUserCouponsRequest = z.input<typeof AssignUserCouponsSchema>;
