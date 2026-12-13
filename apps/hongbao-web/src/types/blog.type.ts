/** A dashboard-managed blog category (`BlogCategory` table). */
export type TBlogCategory = {
  id: string;
  name: string;
  description?: string | null;
};

/** A blog sub-category; each belongs to exactly one `TBlogCategory`. */
export type TBlogSubCategory = { id: string; name: string };

/** Published post as returned by the public `blogs` list (no body). */
export type TBlog = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  categoryId: string;
  category: Pick<TBlogCategory, "id" | "name">;
  subCategoryId: string | null;
  subCategory: TBlogSubCategory | null;
  /** First image in the post body; null when it has none. */
  coverImage: string | null;
  /** Optional listening audio (R2 URL); null when the post has none. */
  audioUrl: string | null;
  readMinutes: number;
  publishedAt: string | null;
  updatedAt: string;
};

/** Public `blogs/:slug` response. */
export type TBlogDetail = TBlog & {
  /** HTML body, rendered through RichTextContent (same shape the editor produces). */
  content: string;
  related: TBlog[];
};

/** A saved post: the list summary plus when it was bookmarked. */
export type TBookmarkedBlog = TBlog & { bookmarkedAt: string };
