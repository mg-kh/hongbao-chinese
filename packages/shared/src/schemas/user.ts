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

/** Dashboard: give one or more promo codes to a user. Already-held ones are skipped. */
export const AssignUserPromoCodesSchema = z.object({
  promoCodeIds: z.array(z.string().min(1)).min(1),
});
export type AssignUserPromoCodesRequest = z.input<
  typeof AssignUserPromoCodesSchema
>;

/** Prefix of the `orderNo` written on enrollments an admin grants by hand. */
export const ADMIN_GRANT_PREFIX = "ADMIN-";

/** Most months an admin can grant in one go. */
export const MAX_ADMIN_GRANT_MONTHS = 12;

/**
 * Dashboard: give a user access to one product without a purchase.
 * `months`: a number grants that many months (30 days each), stacked on any
 * remaining access; `null` grants lifetime access; omitted uses the product's
 * own period (its `perTime`, or lifetime for products without one).
 */
export const AssignUserEnrollmentSchema = z.object({
  productType: z.enum([
    ProductType.COURSE,
    ProductType.MOCK_TEST,
    ProductType.FLASHCARD,
  ]),
  productId: z.string().trim().min(1),
  months: z.number().int().min(1).max(MAX_ADMIN_GRANT_MONTHS).nullish(),
});
export type AssignUserEnrollmentRequest = z.input<
  typeof AssignUserEnrollmentSchema
>;

/** Dashboard: the products of one type an admin can grant (assign dialog). */
export const GrantableProductQuerySchema = z.object({
  type: AssignUserEnrollmentSchema.shape.productType,
});
export type GrantableProductQuery = z.input<typeof GrantableProductQuerySchema>;

/** One row of `GET dashboard/users/grantable-products`. */
export type GrantableProduct = {
  id: string;
  title: string;
  published: boolean;
  /** Months of access the product sells; null = lifetime. */
  perTime: number | null;
};

/**
 * Dashboard: change a user's role. Our database is the source of truth; the
 * API copies the new role to Clerk so the web app's page checks see it.
 */
export const UpdateUserRoleSchema = z.object({
  role: z.enum(Role),
});
export type UpdateUserRoleRequest = z.input<typeof UpdateUserRoleSchema>;
