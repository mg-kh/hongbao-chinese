"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import CategoryPage from "@/app/[locale]/(dashboard)/dashboard/assets/category/components/CategoryPage/CategoryPage";

const Courses = () => {
  return (
    <EditDrawerProvider>
      <CategoryPage />
    </EditDrawerProvider>
  );
};

export default Courses;
