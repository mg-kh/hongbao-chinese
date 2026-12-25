import { z } from "zod";
import { PaginationQuerySchema } from "../common.js";
import { ProductType } from "../enums.js";
import type { PlanPromotion } from "./promotion.js";

/** Most months one plan can last. */
export const MAX_PLAN_MONTHS = 36;

/** Every subscription month is this long, whatever the calendar month. */
export const SUBSCRIPTION_MONTH_DAYS = 30;

/** When access ends after adding `months` subscription months to `from`. */
export const addSubscriptionMonths = (from: Date, months: number) =>
  new Date(
    from.getTime() + months * SUBSCRIPTION_MONTH_DAYS * 24 * 60 * 60 * 1000,
  );

/** Most "what's included" lines on a plan, and the longest one. */
export const MAX_PLAN_INCLUDES = 12;
export const MAX_PLAN_INCLUDE_LENGTH = 120;

const planFields = {
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).nullish(),
  /** "What's included" lines on the plan card; empty hides the list. */
  includes: z
    .array(z.string().trim().min(1).max(MAX_PLAN_INCLUDE_LENGTH))
    .max(MAX_PLAN_INCLUDES),
  /** Months of access one purchase adds; each is a fixed 30 days. */
  months: z.number().int().min(1).max(MAX_PLAN_MONTHS),
  /** Price in MMK for the whole period. */
  price: z.number().int().min(1),
  isActive: z.boolean(),
  /** Highlight as "Most popular"; turns it off on every other plan. */
  isPopular: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
};

// Defaults only on create: `.partial()` would still apply them on update.
export const CreateSubscriptionPlanSchema = z.object({
  ...planFields,
  includes: planFields.includes.default([]),
  isActive: planFields.isActive.default(true),
  isPopular: planFields.isPopular.default(false),
  sortOrder: planFields.sortOrder.default(0),
});
export type CreateSubscriptionPlanRequest = z.input<
  typeof CreateSubscriptionPlanSchema
>;

export const UpdateSubscriptionPlanSchema = z.object(planFields).partial();
export type UpdateSubscriptionPlanRequest = z.input<
  typeof UpdateSubscriptionPlanSchema
>;

/** Row of the public `GET subscription-plans`. */
export type SubscriptionPlan = {
  id: string;
  name: string;
  description: string | null;
  /** "What's included" lines on the plan card; empty hides the list. */
  includes: string[];
  /** Highlighted on the storefront; at most one plan. */
  isPopular: boolean;
  months: number;
  /** List price; `promotion.salePrice` is charged while a promotion is live. */
  price: number;
  promotion: PlanPromotion | null;
};

/** Row of `GET dashboard/subscription-plan`. */
export type DashboardSubscriptionPlan = Omit<SubscriptionPlan, "promotion"> & {
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  /** Orders placed for this plan; a plan with orders can't be deleted. */
  orderCount: number;
};

/** Where a user's subscription stands right now. */
export const SubscriptionState = {
  NONE: "NONE",
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  EXPIRED: "EXPIRED",
} as const;
export type SubscriptionState =
  (typeof SubscriptionState)[keyof typeof SubscriptionState];

/** `GET subscription/me`. */
export type MySubscription = {
  /**
   * ACTIVE wins over a pending renewal, and PENDING over an expired
   * subscription; see `pendingOrder` for a renewal in review.
   */
  state: SubscriptionState;
  /** Null when never subscribed, or when an admin granted the access. */
  planName: string | null;
  startedAt: string | null;
  expiredAt: string | null;
  /** Plan order an admin hasn't reviewed yet. */
  pendingOrder: {
    orderNo: string;
    planName: string;
    createdAt: string;
  } | null;
};

/** Sent in `errors.code` of the 403 when content needs a subscription. */
export type SubscriptionAccessErrorCode =
  "SUBSCRIPTION_EXPIRED" | "SUBSCRIPTION_PENDING" | "NOT_SUBSCRIBED";

export type SubscriptionAccessError = {
  code: SubscriptionAccessErrorCode;
  expiredAt: string | null;
};

/** `POST subscription/enrollments`: add one item to My learning. */
export const EnrollSchema = z.object({
  type: z.enum([
    ProductType.COURSE,
    ProductType.MOCK_TEST,
    ProductType.FLASHCARD,
  ]),
  id: z.string().trim().min(1),
});
export type EnrollRequest = z.input<typeof EnrollSchema>;

/** `GET subscription/library`: what the user enrolled in. */
export const FilterLibrarySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  type: z.enum(ProductType).default(ProductType.ALL),
});
export type FilterLibraryQuery = z.input<typeof FilterLibrarySchema>;

export type LibraryItem = {
  id: string;
  type: Exclude<ProductType, "all">;
  title: string;
  imageUrl: string | null;
  /** Free courses open without a subscription. */
  isFree: boolean;
  /** False once the subscription ended; the item stays listed. */
  hasAccess: boolean;
};

/** Dashboard subscriber list. Omitted status = all. */
export const FilterDashboardSubscriptionSchema = PaginationQuerySchema.extend({
  /** Exact user id, or part of the user's name / email. */
  search: z.string().trim().nullish(),
  status: z
    .enum([SubscriptionState.ACTIVE, SubscriptionState.EXPIRED])
    .nullish(),
});
export type FilterDashboardSubscriptionQuery = z.input<
  typeof FilterDashboardSubscriptionSchema
>;

/** Prefix of the `orderNo` on subscriptions an admin grants by hand. */
export const ADMIN_GRANT_PREFIX = "ADMIN-";

/** Most months an admin can grant in one go. */
export const MAX_ADMIN_GRANT_MONTHS = 12;

/**
 * Dashboard: give a user months of access without a purchase, stacked on
 * whatever they have left.
 */
export const GrantSubscriptionSchema = z.object({
  months: z.number().int().min(1).max(MAX_ADMIN_GRANT_MONTHS),
});
export type GrantSubscriptionRequest = z.input<typeof GrantSubscriptionSchema>;
