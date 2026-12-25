"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import BlogSubCategoryPage from "@/app/[locale]/(dashboard)/dashboard/assets/blog-sub-category/components/BlogSubCategoryPage/BlogSubCategoryPage";

const BlogSubCategory = () => {
  return (
    <EditDrawerProvider>
      <BlogSubCategoryPage />
    </EditDrawerProvider>
  );
};

export default BlogSubCategory;
