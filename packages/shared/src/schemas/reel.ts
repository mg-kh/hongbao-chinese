import { z } from "zod";

// ---------- Category ----------

export const CreateReelCategorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullish(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
});
export type CreateReelCategoryRequest = z.input<
  typeof CreateReelCategorySchema
>;

export const UpdateReelCategorySchema = CreateReelCategorySchema.partial();
export type UpdateReelCategoryRequest = z.input<
  typeof UpdateReelCategorySchema
>;

// ---------- Reel (series) ----------

const ReelBaseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).nullish(),
  categoryId: z.string().min(1),
  // R2 public URL uploaded via `dashboard/upload-image`.
  coverImage: z.string().trim().url().max(2048).nullish(),
  published: z.boolean(),
});

export const CreateReelSchema = ReelBaseSchema.extend({
  published: ReelBaseSchema.shape.published.default(false),
});
export type CreateReelRequest = z.input<typeof CreateReelSchema>;

// Built from the base (no defaults): in zod v4 `.partial()` still applies
// defaults, which would reset `published` on every PATCH.
export const UpdateReelSchema = ReelBaseSchema.partial();
export type UpdateReelRequest = z.input<typeof UpdateReelSchema>;

export const FilterDashboardReelSchema = z.object({
  categoryId: z.string().optional(),
});
export type FilterDashboardReelQuery = z.input<
  typeof FilterDashboardReelSchema
>;

// ---------- Season ----------

export const CreateReelSeasonSchema = z.object({
  reelId: z.string().min(1),
  number: z.coerce.number().int().min(1).max(999),
  title: z.string().trim().max(200).nullish(),
});
export type CreateReelSeasonRequest = z.input<typeof CreateReelSeasonSchema>;

// A season can't move to another reel.
export const UpdateReelSeasonSchema = CreateReelSeasonSchema.omit({
  reelId: true,
}).partial();
export type UpdateReelSeasonRequest = z.input<typeof UpdateReelSeasonSchema>;

// ---------- Episode ----------

const ReelEpisodeBaseSchema = z.object({
  seasonId: z.string().min(1),
  number: z.coerce.number().int().min(1).max(9999),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).nullish(),
  // R2 public URL (`dashboard/upload-video`) or a direct .mp4/.webm/.m3u8 link.
  videoUrl: z.string().trim().url().max(2048),
  thumbnailUrl: z.string().trim().url().max(2048).nullish(),
  duration: z.coerce.number().int().min(0).max(24 * 60 * 60).nullish(),
  published: z.boolean(),
});

export const CreateReelEpisodeSchema = ReelEpisodeBaseSchema.extend({
  published: ReelEpisodeBaseSchema.shape.published.default(true),
});
export type CreateReelEpisodeRequest = z.input<typeof CreateReelEpisodeSchema>;

// An episode may move to another season of the same reel.
export const UpdateReelEpisodeSchema = ReelEpisodeBaseSchema.partial();
export type UpdateReelEpisodeRequest = z.input<typeof UpdateReelEpisodeSchema>;

// ---------- Client ----------

/** Most episodes one feed page returns. */
export const MAX_REEL_FEED_LIMIT = 20;

/**
 * The reels page feed. With `reelId` it plays that reel's episodes in order
 * (season, then episode); otherwise every published episode, newest first,
 * optionally narrowed to one category. `cursor` is the last episode id seen;
 * `episodeId` (first page only) starts the feed at that episode, inclusive.
 */
export const FilterReelFeedSchema = z.object({
  categoryId: z.string().optional(),
  reelId: z.string().optional(),
  cursor: z.string().optional(),
  episodeId: z.string().optional(),
  limit: z.coerce.number().int().positive().max(MAX_REEL_FEED_LIMIT).default(8),
});
export type FilterReelFeedQuery = z.input<typeof FilterReelFeedSchema>;

/** `GET reels`: the series list on the reels home page. */
export const FilterReelListSchema = z.object({
  categoryId: z.string().optional(),
});
export type FilterReelListQuery = z.input<typeof FilterReelListSchema>;
