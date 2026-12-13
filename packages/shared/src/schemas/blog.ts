import { z } from "zod";
import { PaginationQuerySchema } from "../common.js";

/** URL-safe slug: lowercase letters, digits and single hyphens. */
export const BLOG_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const BlogBaseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(
      BLOG_SLUG_REGEX,
      "Slug may only contain lowercase letters, numbers and hyphens",
    ),
  excerpt: z.string().trim().min(1).max(500),
  content: z.string().trim().min(1),
  categoryId: z.string().min(1),
  // Optional; must be a sub-category of `categoryId`.
  subCategoryId: z.string().min(1).nullish(),
  published: z.boolean(),
  // Optional listening audio uploaded to R2 via `dashboard/upload-audio`.
  audioUrl: z.string().trim().url().max(2048).nullish(),
});

export const CreateBlogSchema = BlogBaseSchema.extend({
  published: BlogBaseSchema.shape.published.default(false),
});
export type CreateBlogRequest = z.input<typeof CreateBlogSchema>;

// Built from the base (no defaults): in zod v4 `.partial()` still applies
// defaults, which would reset `published` on every PATCH.
export const UpdateBlogSchema = BlogBaseSchema.partial();
export type UpdateBlogRequest = z.input<typeof UpdateBlogSchema>;

export const FilterBlogSchema = z.object({
  categoryId: z.string().optional(),
  subCategoryId: z.string().optional(),
});
export type FilterBlogQuery = z.input<typeof FilterBlogSchema>;

export const CreateBlogCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullish(),
});
export type CreateBlogCategoryRequest = z.input<
  typeof CreateBlogCategorySchema
>;

export const UpdateBlogCategorySchema = CreateBlogCategorySchema.partial();
export type UpdateBlogCategoryRequest = z.input<
  typeof UpdateBlogCategorySchema
>;

export const CreateBlogSubCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullish(),
  categoryId: z.string().min(1),
});
export type CreateBlogSubCategoryRequest = z.input<
  typeof CreateBlogSubCategorySchema
>;

export const UpdateBlogSubCategorySchema =
  CreateBlogSubCategorySchema.partial();
export type UpdateBlogSubCategoryRequest = z.input<
  typeof UpdateBlogSubCategorySchema
>;

export const FilterBlogSubCategorySchema = z.object({
  categoryId: z.string().optional(),
});
export type FilterBlogSubCategoryQuery = z.input<
  typeof FilterBlogSubCategorySchema
>;

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

/**
 * Dashboard list filter + pagination. Dates are inclusive UTC calendar days on the post's
 * `createdAt` (drafts have no publish date), matching the purchase filters.
 */
export const FilterDashboardBlogSchema = PaginationQuerySchema.extend({
  ...FilterBlogSchema.shape,
  start_date: IsoDate.nullish(),
  end_date: IsoDate.nullish(),
});
export type FilterDashboardBlogQuery = z.input<
  typeof FilterDashboardBlogSchema
>;

/** Most bookmarks one sync request may merge in. */
export const MAX_BLOG_BOOKMARK_SYNC = 500;

/**
 * Bookmarks a reader saved in the browser before signing in, merged into
 * their account. Unknown or unpublished ids are skipped, not rejected.
 */
export const SyncBlogBookmarksSchema = z.object({
  blogIds: z.array(z.string().min(1)).max(MAX_BLOG_BOOKMARK_SYNC),
});
export type SyncBlogBookmarksRequest = z.input<typeof SyncBlogBookmarksSchema>;
