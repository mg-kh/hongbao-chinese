import { z } from "zod";
import { PaginationQuerySchema } from "../common.js";

export const PurchaseApproveSchema = z.object({
  purchaseId: z.string().min(1),
});
export type PurchaseApproveRequest = z.input<typeof PurchaseApproveSchema>;

export const PurchaseRejectSchema = z.object({
  purchaseId: z.string().min(1),
  reason: z.string().trim().min(1).max(500),
});
export type PurchaseRejectRequest = z.input<typeof PurchaseRejectSchema>;

export const PurchasePaginationSchema = PaginationQuerySchema.extend({
  search: z.string().nullish(),
  start_date: z.string().nullish(),
  end_date: z.string().nullish(),
  /** Bank account the order was paid to (`Purchase.bankAccountId`). */
  bank_account_id: z.string().nullish(),
});
export type PurchasePaginationQuery = z.input<typeof PurchasePaginationSchema>;

export const CreateClientPurchaseSchema = z.object({
  contact: z.object({
    name: z.string().trim().min(1),
    email: z.string().email(),
    phone: z.string().trim().min(1),
  }),
  planId: z.string().min(1),
  /** Already applied to this plan through `promo-code/apply`. */
  promoCode: z.string().trim().min(1).optional(),
  /** Active bank account paid to; its bankName is snapshotted on the order. */
  bankAccountId: z.string().min(1),
  transactionNo: z.string().trim().min(6).max(6),
  /** What the buyer was shown; refused if it differs from the current price. */
  totalAmount: z.number().int().nonnegative(),
});
export type CreateClientPurchaseRequest = z.input<
  typeof CreateClientPurchaseSchema
>;

/**
 * Order status filter for `purchase/my-purchases`. Purchase history is a
 * record of what was bought, so it mirrors the DB purchase status as-is.
 */
export const OrderStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  CANCELLED: "CANCELLED",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const FilterClientPurchaseSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  /** Omitted = all orders. */
  status: z.enum(OrderStatus).nullish(),
  start_date: z.string().nullish(),
  end_date: z.string().nullish(),
});
export type FilterClientPurchaseQuery = z.input<
  typeof FilterClientPurchaseSchema
>;
