import useApiQuery from "@/hooks/fetching/useApiQuery";
import { map } from "lodash";
import { useMemo } from "react";
import { TBlogCategoryRes } from "@/app/[locale]/(dashboard)/dashboard/assets/blog-category/types/blog-category.type";

const useBlogCategories = () => {
  const {
    data: blogCategoryRes,
    isLoading,
    isFetching,
  } = useApiQuery<{ data: TBlogCategoryRes[] }, TBlogCategoryRes[]>({
    url: "dashboard/blog-category",
    key: "blog_category",
    select: (data) => data?.data,
    // Shared by the category page, blog list and editor; every category
    // mutation invalidates this key, so there is no need to refetch per mount.
    staleTime: 5 * 60 * 1000,
  });

  const blogCategoryDropdownData = useMemo(
    () => map(blogCategoryRes, (c) => ({ label: c.name, value: c.id })),
    [blogCategoryRes],
  );

  return {
    data: blogCategoryRes || [],
    blogCategoryDropdownData,
    isLoading,
    isFetching,
  };
};

export default useBlogCategories;
