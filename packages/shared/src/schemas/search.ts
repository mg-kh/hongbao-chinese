import { z } from "zod";

/** Query for the public global search (navbar spotlight). */
export const GlobalSearchSchema = z.object({
  q: z.string().trim().min(1).max(100),
  /** Max results per group (course, mock test, flashcard, blog). */
  limit: z.coerce.number().int().min(1).max(10).default(5),
});
export type GlobalSearchQuery = z.input<typeof GlobalSearchSchema>;
