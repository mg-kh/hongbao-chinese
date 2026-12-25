"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import ReelCategoryPage from "@/app/[locale]/(dashboard)/dashboard/assets/reel-category/components/ReelCategoryPage/ReelCategoryPage";

const ReelCategory = () => {
  return (
    <EditDrawerProvider>
      <ReelCategoryPage />
    </EditDrawerProvider>
  );
};

export default ReelCategory;
