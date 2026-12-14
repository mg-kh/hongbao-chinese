import { z } from "zod";
import { ProductType, PromotionType } from "../enums.js";
import { PaginationQuerySchema } from "../common.js";

/** Product types a promotion can hold (everything sellable). */
export const PromotableProductType = z.enum([
  ProductType.COURSE,
  ProductType.MOCK_TEST,
  ProductType.FLASHCARD,
]);
export type PromotableProductType = z.infer<typeof PromotableProductType>;

/** Most products a single assign request may carry. */
export const MAX_PROMOTION_ITEMS_PER_REQUEST = 500;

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

export const PromotionItemInputSchema = z.object({
  productType: PromotableProductType,
  productId: z.string().min(1),
});
export type PromotionItemInput = z.input<typeof PromotionItemInputSchema>;

const itemsSchema = z
  .array(PromotionItemInputSchema)
  .max(MAX_PROMOTION_ITEMS_PER_REQUEST)
  .refine(
    (items) => new Set(items.map((i) => i.productId)).size === items.length,
    { message: "A product is listed twice" },
  );

export const CreatePromotionSchema = z
  .object({
    ...promotionFields,
    isActive: promotionFields.isActive.default(true),
    /** Products to put on promotion straight away. */
    items: itemsSchema.default([]),
  })
  .superRefine(addFieldIssues);
export type CreatePromotionRequest = z.input<typeof CreatePromotionSchema>;

export const UpdatePromotionSchema = z
  .object(promotionFields)
  .partial()
  .superRefine(addFieldIssues);
export type UpdatePromotionRequest = z.input<typeof UpdatePromotionSchema>;

/** Add one or many products in one request; ones already in it are kept. */
export const AssignPromotionItemsSchema = z.object({
  items: itemsSchema.min(1),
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

export const PromotableProductQuerySchema = z.object({
  type: PromotableProductType.nullish(),
});
export type PromotableProductQuery = z.input<
  typeof PromotableProductQuerySchema
>;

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
 * list price (a promotion can't raise it) and never below 0. Free products
 * stay free.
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

/** Live promotion on a storefront product (shop, detail pages). */
export type ProductPromotion = {
  id: string;
  name: string;
  /** Percent off shows a "-N%" badge; amount off shows none. */
  discountType: PromotionType;
  /** Percent (1-99) or MMK off, as set on the promotion. */
  discountValue: number;
  endsAt: string | null;
  /** Promotional price for the product's whole `perTime` period. */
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

/** A product inside a promotion, priced. */
export type PromotionItemRow = {
  id: string;
  productType: PromotableProductType;
  productId: string;
  title: string;
  published: boolean;
  /** List price for the product's `perTime` period. */
  listPrice: number;
  /** Months the list price covers; null/0 = lifetime. */
  perTime: number | null;
  /** Price under this promotion. */
  promoPrice: number;
};

/** `GET dashboard/promotion/:id`. */
export type PromotionDetail = Omit<PromotionListItem, "itemCount"> & {
  description: string | null;
  items: PromotionItemRow[];
};

/** Row of `GET dashboard/promotion/products`: what can be put on promotion. */
export type PromotableProduct = {
  id: string;
  type: PromotableProductType;
  title: string;
  price: number;
  perTime: number | null;
  published: boolean;
  category: string | null;
  /** Live or upcoming promotions already holding this product. */
  promotions: { id: string; name: string }[];
};

/** Most flash sales the shop shows at once, and products per sale. */
export const MAX_FLASH_SALES = 3;
export const MAX_FLASH_SALE_PRODUCTS = 12;

/**
 * A time-boxed promotion for the shop's Flash Sale section: LIVE ones end at
 * `endsAt`, SCHEDULED ones start at `startsAt`. `P` is the shop's product
 * shape (as `shop/all-products` returns it) plus `flashSalePrice`, the
 * product's whole-period price under this sale.
 */
export type FlashSale<P = unknown> = {
  id: string;
  name: string;
  discountType: PromotionType;
  discountValue: number;
  startsAt: string | null;
  endsAt: string | null;
  status: typeof PromotionStatus.LIVE | typeof PromotionStatus.SCHEDULED;
  products: (P & { flashSalePrice: number })[];
};
