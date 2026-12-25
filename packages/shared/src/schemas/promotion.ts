import { z } from "zod";
import { PromotionType } from "../enums.js";
import { PaginationQuerySchema } from "../common.js";

/** Most plans a single assign request may carry. */
export const MAX_PROMOTION_ITEMS_PER_REQUEST = 100;

/** Price in MMK: a whole, non-negative amount. */
const priceSchema = z.number().int().nonnegative();

const isoDate = z.iso.datetime({ offset: true });

const promotionFields = {
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).nullish(),
  discountType: z.enum(PromotionType),
  /** PERCENTAGE: 1-99 percent off. AMOUNT_OFF: MMK taken off the list price. */
  discountValue: priceSchema,
  isActive: z.boolean(),
  startsAt: isoDate.nullish(),
  endsAt: isoDate.nullish(),
};

type DiscountFields = {
  discountType?: PromotionType;
  discountValue?: number;
  startsAt?: string | null;
  endsAt?: string | null;
};

/** Rules that need two fields; also re-checked on the merged row on update. */
export const promotionFieldIssues = (v: DiscountFields) => {
  const issues: { path: string; message: string }[] = [];
  if (
    v.discountType === PromotionType.PERCENTAGE &&
    v.discountValue !== undefined &&
    (v.discountValue < 1 || v.discountValue > 99)
  ) {
    issues.push({
      path: "discountValue",
      message: "Percent off must be between 1 and 99",
    });
  }
  if (
    v.discountType === PromotionType.AMOUNT_OFF &&
    v.discountValue !== undefined &&
    v.discountValue < 1
  ) {
    issues.push({
      path: "discountValue",
      message: "Amount off must be at least 1 MMK",
    });
  }
  if (v.startsAt && v.endsAt && new Date(v.endsAt) <= new Date(v.startsAt)) {
    issues.push({ path: "endsAt", message: "End must be after the start" });
  }
  return issues;
};

const addFieldIssues = (v: DiscountFields, ctx: z.RefinementCtx) => {
  for (const { path, message } of promotionFieldIssues(v)) {
    ctx.addIssue({ code: "custom", path: [path], message });
  }
};

const planIdsSchema = z
  .array(z.string().min(1))
  .max(MAX_PROMOTION_ITEMS_PER_REQUEST)
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "A plan is listed twice",
  });

export const CreatePromotionSchema = z
  .object({
    ...promotionFields,
    isActive: promotionFields.isActive.default(true),
    /** Plans to put on promotion straight away. */
    planIds: planIdsSchema.default([]),
  })
  .superRefine(addFieldIssues);
export type CreatePromotionRequest = z.input<typeof CreatePromotionSchema>;

export const UpdatePromotionSchema = z
  .object(promotionFields)
  .partial()
  .superRefine(addFieldIssues);
export type UpdatePromotionRequest = z.input<typeof UpdatePromotionSchema>;

/** Add one or many plans in one request; ones already in it are kept. */
export const AssignPromotionItemsSchema = z.object({
  planIds: planIdsSchema.min(1),
});
export type AssignPromotionItemsRequest = z.input<
  typeof AssignPromotionItemsSchema
>;

export const RemovePromotionItemsSchema = z.object({
  itemIds: z
    .array(z.string().min(1))
    .min(1)
    .max(MAX_PROMOTION_ITEMS_PER_REQUEST),
});
export type RemovePromotionItemsRequest = z.input<
  typeof RemovePromotionItemsSchema
>;

/** Where a promotion stands right now, derived from isActive + its window. */
export const PromotionStatus = {
  LIVE: "LIVE",
  SCHEDULED: "SCHEDULED",
  ENDED: "ENDED",
  INACTIVE: "INACTIVE",
} as const;
export type PromotionStatus =
  (typeof PromotionStatus)[keyof typeof PromotionStatus];

export const FilterPromotionSchema = PaginationQuerySchema.extend({
  status: z.enum(PromotionStatus).nullish(),
  search: z.string().trim().max(120).nullish(),
});
export type FilterPromotionQuery = z.input<typeof FilterPromotionSchema>;

type DateLike = Date | string | null | undefined;

export const promotionStatus = (
  p: { isActive: boolean; startsAt?: DateLike; endsAt?: DateLike },
  now: Date = new Date(),
): PromotionStatus => {
  if (!p.isActive) return PromotionStatus.INACTIVE;
  if (p.endsAt && new Date(p.endsAt) <= now) return PromotionStatus.ENDED;
  if (p.startsAt && new Date(p.startsAt) > now)
    return PromotionStatus.SCHEDULED;
  return PromotionStatus.LIVE;
};

export type PromotionDiscount = {
  discountType: PromotionType;
  discountValue: number;
};

/**
 * What `listPrice` sells for under a promotion, in whole MMK. Never above the
 * list price (a promotion can't raise it) and never below 0.
 */
export const promotionPrice = (
  listPrice: number,
  { discountType, discountValue }: PromotionDiscount,
): number => {
  if (listPrice <= 0) return Math.max(listPrice, 0);
  const price =
    discountType === PromotionType.PERCENTAGE
      ? Math.round((listPrice * (100 - discountValue)) / 100)
      : listPrice - discountValue;
  return Math.min(Math.max(price, 0), listPrice);
};

// ---------- response shapes ----------

/** Live promotion on a subscription plan. */
export type PlanPromotion = {
  id: string;
  name: string;
  /** Percent off shows a "-N%" badge; amount off shows none. */
  discountType: PromotionType;
  /** Percent (1-99) or MMK off, as set on the promotion. */
  discountValue: number;
  endsAt: string | null;
  /** Promotional price for the plan's whole period. */
  salePrice: number;
};

/** Row of `GET dashboard/promotion`. */
export type PromotionListItem = {
  id: string;
  name: string;
  discountType: PromotionType;
  discountValue: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  status: PromotionStatus;
  itemCount: number;
  createdAt: string;
};

/** A plan inside a promotion, priced. */
export type PromotionItemRow = {
  id: string;
  planId: string;
  name: string;
  months: number;
  /** Whether the plan itself is on sale in the storefront. */
  isActive: boolean;
  listPrice: number;
  /** Price under this promotion. */
  promoPrice: number;
};

/** `GET dashboard/promotion/:id`. */
export type PromotionDetail = Omit<PromotionListItem, "itemCount"> & {
  description: string | null;
  items: PromotionItemRow[];
};

/** Row of `GET dashboard/promotion/plans`: what can be put on promotion. */
export type PromotablePlan = {
  id: string;
  name: string;
  months: number;
  price: number;
  isActive: boolean;
  /** Live or upcoming promotions already holding this plan. */
  promotions: { id: string; name: string }[];
};
