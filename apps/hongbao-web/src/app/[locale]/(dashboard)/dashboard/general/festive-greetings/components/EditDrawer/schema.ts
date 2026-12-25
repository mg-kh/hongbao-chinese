import { z } from "zod";

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Pick a colour, e.g. #d91e26");

const isoDate = z
  .string({ error: "Date is required" })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date is required");

export const festiveGreetingFormSchema = z
  .object({
    title: z.string().trim().min(1, "Occasion name is required").max(150),
    colorFrom: hexColor,
    colorTo: hexColor,
    greeting: z.string().trim().min(1, "Greeting is required").max(60),
    pinyin: z.string().trim().max(120).optional(),
    message: z.string().trim().max(500).optional(),
    imageUrl: z.string().nullable(),
    startDate: isoDate,
    endDate: isoDate,
    isActive: z.boolean(),
  })
  .refine((v) => v.endDate >= v.startDate, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export type TFestiveGreetingFormField = z.infer<
  typeof festiveGreetingFormSchema
>;
