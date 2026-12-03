"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import BlogCategoryPage from "./components/BlogCategoryPage/BlogCategoryPage";

const BlogCategory = () => {
  return (
    <EditDrawerProvider>
      <BlogCategoryPage />
    </EditDrawerProvider>
  );
};

export default BlogCategory;
