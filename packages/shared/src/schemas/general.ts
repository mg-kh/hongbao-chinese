import { z } from "zod";

const BankAccountBaseSchema = z.object({
  bankName: z.string().trim().min(1).max(100),
  accountName: z.string().trim().min(1).max(150),
  accountNumber: z.string().trim().min(1).max(100),
  // Uploaded to R2 via `dashboard/upload-image`.
  qrImageUrl: z.string().trim().url().max(2048).nullish(),
  note: z.string().trim().max(500).nullish(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export const CreateBankAccountSchema = BankAccountBaseSchema.extend({
  isActive: BankAccountBaseSchema.shape.isActive.default(true),
  sortOrder: BankAccountBaseSchema.shape.sortOrder.default(0),
});
export type CreateBankAccountRequest = z.input<typeof CreateBankAccountSchema>;

// Built from the base (no defaults) so a PATCH never resets omitted fields.
export const UpdateBankAccountSchema = BankAccountBaseSchema.partial();
export type UpdateBankAccountRequest = z.input<typeof UpdateBankAccountSchema>;

const ReviewFormLinkBaseSchema = z.object({
  title: z.string().trim().min(1).max(150),
  url: z
    .string()
    .trim()
    .max(2048)
    .url()
    .refine((v) => /^https?:\/\//i.test(v), "URL must start with http(s)://"),
  description: z.string().trim().max(500).nullish(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export const CreateReviewFormLinkSchema = ReviewFormLinkBaseSchema.extend({
  isActive: ReviewFormLinkBaseSchema.shape.isActive.default(true),
  sortOrder: ReviewFormLinkBaseSchema.shape.sortOrder.default(0),
});
export type CreateReviewFormLinkRequest = z.input<
  typeof CreateReviewFormLinkSchema
>;

export const UpdateReviewFormLinkSchema = ReviewFormLinkBaseSchema.partial();
export type UpdateReviewFormLinkRequest = z.input<
  typeof UpdateReviewFormLinkSchema
>;

const HowItWorksVideoBaseSchema = z.object({
  title: z.string().trim().min(1).max(150),
  // Any source the Vidstack player accepts (YouTube, Vimeo, mp4, HLS).
  url: z
    .string()
    .trim()
    .max(2048)
    .url()
    .refine((v) => /^https?:\/\//i.test(v), "URL must start with http(s)://"),
  description: z.string().trim().max(500).nullish(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  showOnHomePage: z.boolean(),
});

export const CreateHowItWorksVideoSchema = HowItWorksVideoBaseSchema.extend({
  isActive: HowItWorksVideoBaseSchema.shape.isActive.default(true),
  sortOrder: HowItWorksVideoBaseSchema.shape.sortOrder.default(0),
  showOnHomePage: HowItWorksVideoBaseSchema.shape.showOnHomePage.default(false),
});
export type CreateHowItWorksVideoRequest = z.input<
  typeof CreateHowItWorksVideoSchema
>;

export const UpdateHowItWorksVideoSchema = HowItWorksVideoBaseSchema.partial();
export type UpdateHowItWorksVideoRequest = z.input<
  typeof UpdateHowItWorksVideoSchema
>;

// Query strings arrive as text, so accept "true"/"false".
export const FilterPublicHowItWorksVideoSchema = z.object({
  homePage: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});
export type FilterPublicHowItWorksVideoQuery = z.input<
  typeof FilterPublicHowItWorksVideoSchema
>;
