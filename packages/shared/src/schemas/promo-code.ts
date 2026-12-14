import { z } from "zod";
import { DiscountType } from "../enums.js";

export const CreatePromoCodeSchema = z.object({
  code: z
    .string()
    .min(1)
    .max(50)
    .transform((v) => v.trim().toUpperCase()),
  description: z.string().nullish(),
  discountType: z.enum(DiscountType).default(DiscountType.PERCENTAGE),
  discountValue: z.number().positive(),
  usageLimit: z.number().int().positive().nullish(),
  perUserLimit: z.number().int().positive().default(1).nullish(),
  isActive: z.boolean().default(true),
  startsAt: z.iso.datetime({ offset: true }).nullish(),
  expiresAt: z.iso.datetime({ offset: true }).nullish(),
  courseIds: z.array(z.string().min(1)).default([]),
  mockTestIds: z.array(z.string().min(1)).default([]),
  flashcardIds: z.array(z.string().min(1)).default([]),
});
export type CreatePromoCodeRequest = z.input<typeof CreatePromoCodeSchema>;

export const UpdatePromoCodeSchema = CreatePromoCodeSchema.partial();
export type UpdatePromoCodeRequest = z.input<typeof UpdatePromoCodeSchema>;

export const PromoCodeToCourseSchema = z.object({
  promoCodeId: z.string().min(1),
  courseId: z.string().min(1),
});
export type PromoCodeToCourseRequest = z.input<typeof PromoCodeToCourseSchema>;

export const PromoCodeToMockTestSchema = z.object({
  promoCodeId: z.string().min(1),
  mockTestId: z.string().min(1),
});
export type PromoCodeToMockTestRequest = z.input<
  typeof PromoCodeToMockTestSchema
>;

export const PromoCodeToFlashcardSchema = z.object({
  promoCodeId: z.string().min(1),
  flashcardId: z.string().min(1),
});
export type PromoCodeToFlashcardRequest = z.input<
  typeof PromoCodeToFlashcardSchema
>;

/** Exactly one of courseId / mockTestId / flashcardId identifies the product. */
export const UseClientPromoCodeSchema = z
  .object({
    code: z
      .string()
      .min(1)
      .transform((v) => v.trim().toUpperCase()),
    courseId: z.string().min(1).optional(),
    mockTestId: z.string().min(1).optional(),
    flashcardId: z.string().min(1).optional(),
  })
  .refine(
    (v) =>
      [v.courseId, v.mockTestId, v.flashcardId].filter(Boolean).length === 1,
    { message: "Provide exactly one of courseId, mockTestId or flashcardId" },
  );
export type UseClientPromoCodeRequest = z.input<
  typeof UseClientPromoCodeSchema
>;
