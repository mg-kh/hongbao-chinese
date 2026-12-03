export type TBlogCategoryRes = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { blogs: number; subCategories: number };
};
