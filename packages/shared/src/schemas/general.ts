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

// Banner gradient stop, e.g. "#d91e26".
const FestiveHexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Expected a #rrggbb colour");

const FestiveIsoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

const FestiveGreetingBaseSchema = z.object({
  title: z.string().trim().min(1).max(150),
  colorFrom: FestiveHexColor,
  colorTo: FestiveHexColor,
  greeting: z.string().trim().min(1).max(60),
  pinyin: z.string().trim().max(120).nullish(),
  message: z.string().trim().max(500).nullish(),
  // Uploaded to R2 via `dashboard/upload-image`.
  imageUrl: z.string().trim().url().max(2048).nullish(),
  // Inclusive, in Myanmar time.
  startDate: FestiveIsoDate,
  endDate: FestiveIsoDate,
  isActive: z.boolean(),
});

const endNotBeforeStart = (v: { startDate?: string; endDate?: string }) =>
  !v.startDate || !v.endDate || v.endDate >= v.startDate;
const endNotBeforeStartError = {
  message: "End date must be on or after the start date",
  path: ["endDate"],
};

export const CreateFestiveGreetingSchema = FestiveGreetingBaseSchema.extend({
  colorFrom: FestiveGreetingBaseSchema.shape.colorFrom.default("#8c1515"),
  colorTo: FestiveGreetingBaseSchema.shape.colorTo.default("#d91e26"),
  isActive: FestiveGreetingBaseSchema.shape.isActive.default(true),
}).refine(endNotBeforeStart, endNotBeforeStartError);
export type CreateFestiveGreetingRequest = z.input<
  typeof CreateFestiveGreetingSchema
>;

// A PATCH carrying only one date is checked against the stored one in the API.
export const UpdateFestiveGreetingSchema =
  FestiveGreetingBaseSchema.partial().refine(
    endNotBeforeStart,
    endNotBeforeStartError,
  );
export type UpdateFestiveGreetingRequest = z.input<
  typeof UpdateFestiveGreetingSchema
>;

// Privacy policy: one rich-text (editor HTML) document per site locale.
export const PRIVACY_POLICY_LOCALES = ["en", "mm"] as const;
export const PrivacyPolicyLocaleSchema = z.enum(PRIVACY_POLICY_LOCALES);
export type PrivacyPolicyLocale = z.infer<typeof PrivacyPolicyLocaleSchema>;

export const PrivacyPolicyLocaleParamSchema = z.object({
  locale: PrivacyPolicyLocaleSchema,
});

// Empty content is allowed: it clears the policy so the public page falls
// back to its built-in text.
export const UpsertPrivacyPolicySchema = z.object({
  content: z.string().max(500_000),
});
export type UpsertPrivacyPolicyRequest = z.input<
  typeof UpsertPrivacyPolicySchema
>;

// FAQ: home page questions. Each row carries every site locale; English is
// required, and Myanmar falls back to it when left blank.
export const FAQ_LOCALES = ["en", "mm"] as const;
export const FaqLocaleSchema = z.enum(FAQ_LOCALES);
export type FaqLocale = z.infer<typeof FaqLocaleSchema>;

export const FaqLocaleParamSchema = z.object({ locale: FaqLocaleSchema });

const FaqBaseSchema = z.object({
  questionEn: z.string().trim().min(1).max(300),
  answerEn: z.string().trim().min(1).max(3000),
  questionMm: z.string().trim().max(300).nullish(),
  answerMm: z.string().trim().max(3000).nullish(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

// A translation is all or nothing: a question without its answer (or the
// reverse) would show a half-English entry.
const mmPaired = (v: { questionMm?: string | null; answerMm?: string | null }) =>
  v.questionMm === undefined ||
  v.answerMm === undefined ||
  !v.questionMm === !v.answerMm;
const mmPairedError = {
  message: "Fill in both the Myanmar question and answer, or neither",
  path: ["answerMm"],
};

export const CreateFaqSchema = FaqBaseSchema.extend({
  isActive: FaqBaseSchema.shape.isActive.default(true),
  sortOrder: FaqBaseSchema.shape.sortOrder.default(0),
}).refine(mmPaired, mmPairedError);
export type CreateFaqRequest = z.input<typeof CreateFaqSchema>;

export const UpdateFaqSchema = FaqBaseSchema.partial().refine(
  mmPaired,
  mmPairedError,
);
export type UpdateFaqRequest = z.input<typeof UpdateFaqSchema>;
