import { z } from "zod";

export const bankAccountFormSchema = z.object({
  bankName: z.string().trim().min(1, "Bank / wallet name is required").max(100),
  accountName: z.string().trim().min(1, "Account name is required").max(150),
  accountNumber: z
    .string()
    .trim()
    .min(1, "Account / phone number is required")
    .max(100),
  qrImageUrl: z.string().nullable(),
  note: z.string().trim().max(500).optional(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export type TBankAccountFormField = z.infer<typeof bankAccountFormSchema>;
