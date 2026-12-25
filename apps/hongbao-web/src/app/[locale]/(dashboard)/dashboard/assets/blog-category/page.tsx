"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import BlogCategoryPage from "@/app/[locale]/(dashboard)/dashboard/assets/blog-category/components/BlogCategoryPage/BlogCategoryPage";

const BlogCategory = () => {
  return (
    <EditDrawerProvider>
      <BlogCategoryPage />
    </EditDrawerProvider>
  );
};

export default BlogCategory;
