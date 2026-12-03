export type TBlogSubCategoryRes = {
  id: string;
  name: string;
  description: string | null;
  categoryId: string;
  category: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
  _count?: { blogs: number };
};
