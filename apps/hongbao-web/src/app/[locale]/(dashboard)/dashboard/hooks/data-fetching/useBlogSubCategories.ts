import useApiQuery from "@/hooks/fetching/useApiQuery";
import { filter, map } from "lodash";
import { useMemo } from "react";
import { TBlogSubCategoryRes } from "@/app/[locale]/(dashboard)/dashboard/assets/blog-sub-category/types/blog-sub-category.type";

/**
 * Every blog sub-category, fetched once and narrowed here: pass `categoryId`
 * to get only that category's sub-categories (e.g. for a dependent dropdown).
 */
const useBlogSubCategories = (categoryId?: string | null) => {
  const {
    data: blogSubCategoryRes,
    isLoading,
    isFetching,
  } = useApiQuery<{ data: TBlogSubCategoryRes[] }, TBlogSubCategoryRes[]>({
    url: "dashboard/blog-sub-category",
    key: "blog_sub_category",
    select: (data) => data?.data,
    // Every sub-category mutation invalidates this key.
    staleTime: 5 * 60 * 1000,
  });

  const blogSubCategoryDropdownData = useMemo(
    () =>
      map(
        categoryId
          ? filter(blogSubCategoryRes, (s) => s.categoryId === categoryId)
          : [],
        (s) => ({ label: s.name, value: s.id }),
      ),
    [blogSubCategoryRes, categoryId],
  );

  return {
    data: blogSubCategoryRes || [],
    blogSubCategoryDropdownData,
    isLoading,
    isFetching,
  };
};

export default useBlogSubCategories;
