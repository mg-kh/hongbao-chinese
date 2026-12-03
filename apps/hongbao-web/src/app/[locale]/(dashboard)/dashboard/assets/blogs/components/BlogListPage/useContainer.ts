import { BLOG_EDITOR } from "@/constants/DashboardRoutes";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useRouter } from "@/i18n/navigation";
import { DatesRangeValue } from "@mantine/dates";
import { useState } from "react";
import useBlogCategories from "../../../../hooks/data-fetching/useBlogCategories";
import { TDashboardBlogPage } from "../../types/blog.type";

type TFilters = {
  categoryId?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

const useContainer = () => {
  const router = useRouter();
  const [filters, setFilters] = useState<TFilters>({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const { blogCategoryDropdownData, isLoading: isCategoriesLoading } =
    useBlogCategories();

  // Empty values are dropped so they don't reach the API as `?categoryId=`.
  const activeFilters = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => !!v),
  );
  const params = { ...activeFilters, page, limit };

  const { data, isLoading } = useApiQuery<
    { data: TDashboardBlogPage },
    TDashboardBlogPage
  >({
    url: "dashboard/blog",
    // "blog" first, so mutations invalidating ["blog"] refresh every page.
    key: ["blog", params],
    params,
    select: (res) => res?.data,
    // Keep the current rows on screen while the next page loads.
    placeholderData: (prev) => prev,
  });

  // Any filter change can shrink the result set, so go back to page 1.
  const updateFilters = (next: Partial<TFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
  };

  const handleCategoryChange = (categoryId: string | null) =>
    updateFilters({ categoryId });

  // DateRangeInput yields "YYYY-MM-DD" strings; either end may be null mid-pick.
  const handleDateRangeChange = ([start, end]: DatesRangeValue) =>
    updateFilters({
      start_date: start ? String(start) : null,
      end_date: end ? String(end) : null,
    });

  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };

  const openEditor = (blogId?: string) => router.push(BLOG_EDITOR(blogId));

  return {
    blogs: data?.items ?? [],
    isLoading,
    openEditor,
    hasFilters: Object.keys(activeFilters).length > 0,
    categoryId: filters.categoryId ?? null,
    blogCategoryDropdownData,
    isCategoriesLoading,
    handleCategoryChange,
    handleDateRangeChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
  };
};

export default useContainer;
