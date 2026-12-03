export type TDashboardBlogRes = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryId: string;
  category: { id: string; name: string };
  subCategoryId: string | null;
  subCategory: { id: string; name: string } | null;
  readMinutes: number;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string; imageUrl?: string | null } | null;
  audioUrl?: string | null;
  /** Only present on the detail (`dashboard/blog/:id`) response. */
  content?: string;
};

/** `GET dashboard/blog` - one page of the filtered list. */
export type TDashboardBlogPage = {
  items: TDashboardBlogRes[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};
