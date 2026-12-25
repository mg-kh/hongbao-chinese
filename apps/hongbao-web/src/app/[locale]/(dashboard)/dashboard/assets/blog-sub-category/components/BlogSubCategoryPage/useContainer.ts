import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { filter } from "lodash";
import { useState } from "react";
import useBlogCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogCategories";
import useBlogSubCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogSubCategories";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const { data: blogSubCategories, isLoading } = useBlogSubCategories();
  const { blogCategoryDropdownData, isLoading: isCategoriesLoading } =
    useBlogCategories();

  const rows = categoryId
    ? filter(blogSubCategories, (s) => s.categoryId === categoryId)
    : blogSubCategories;

  return {
    open,
    opened,
    rows,
    total: rows?.length ?? 0,
    isLoading,
    categoryId,
    setCategoryId,
    clearFilters: () => setCategoryId(null),
    blogCategoryDropdownData,
    isCategoriesLoading,
  };
};

export default useContainer;
