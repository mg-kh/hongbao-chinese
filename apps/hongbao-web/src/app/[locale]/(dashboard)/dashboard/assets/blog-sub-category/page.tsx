"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import BlogSubCategoryPage from "./components/BlogSubCategoryPage/BlogSubCategoryPage";

const BlogSubCategory = () => {
  return (
    <EditDrawerProvider>
      <BlogSubCategoryPage />
    </EditDrawerProvider>
  );
};

export default BlogSubCategory;
