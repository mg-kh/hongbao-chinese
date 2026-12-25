import { z } from "zod";

export type Json = string | number | boolean | Json[] | { [key: string]: Json };

export const JsonSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.array(JsonSchema),
    z.record(z.string(), JsonSchema),
  ]),
);

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  // Same cap as the dashboard's largest "Per page" option.
  limit: z.coerce.number().int().positive().max(100).default(10),
});

/**
 * Opt-in pagination for list endpoints that also serve "fetch everything"
 * callers (e.g. dropdowns): without `page` the endpoint returns the full list.
 */
export const OptionalPaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});
