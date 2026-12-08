import { BLOG_EDITOR } from "@/constants/DashboardRoutes";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useRouter } from "@/i18n/navigation";
import { DatesRangeValue } from "@mantine/dates";
import { useState } from "react";
import useBlogCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogCategories";
import useBlogSubCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogSubCategories";
import { TDashboardBlogPage } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/types/blog.type";

type TFilters = {
  categoryId?: string | null;
  subCategoryId?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

const useContainer = () => {
  const router = useRouter();
  const [filters, setFilters] = useState<TFilters>({});
  // What the date picker shows, including a half-picked range; the filter
  // only takes full ranges (see handleDateRangeChange).
  const [dateRange, setDateRange] = useState<DatesRangeValue>([null, null]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const { blogCategoryDropdownData, isLoading: isCategoriesLoading } =
    useBlogCategories();
  const { blogSubCategoryDropdownData, isLoading: isSubCategoriesLoading } =
    useBlogSubCategories(filters.categoryId);

  // Empty values are dropped so they don't reach the API as `?categoryId=`.
  const activeFilters = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => !!v),
  );
  const params = { ...activeFilters, page, limit };

  const { data, isLoading, isFetching } = useApiQuery<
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

  // A sub-category only exists within its category, so reset it too.
  const handleCategoryChange = (categoryId: string | null) =>
    updateFilters({ categoryId, subCategoryId: null });

  const handleSubCategoryChange = (subCategoryId: string | null) =>
    updateFilters({ subCategoryId });

  // DateRangeInput yields "YYYY-MM-DD" strings. The first click of a pick
  // emits [start, null]; skip it so a half-picked range doesn't send its own
  // request. Clearing ([null, null]) and full ranges still apply.
  const handleDateRangeChange = (range: DatesRangeValue) => {
    setDateRange(range);
    const [start, end] = range;
    if (!!start !== !!end) return;
    updateFilters({
      start_date: start ? String(start) : null,
      end_date: end ? String(end) : null,
    });
  };

  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setDateRange([null, null]);
    setPage(1);
  };

  const openEditor = (blogId?: string) => router.push(BLOG_EDITOR(blogId));

  return {
    blogs: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    openEditor,
    hasFilters: Object.keys(activeFilters).length > 0,
    clearFilters,
    categoryId: filters.categoryId ?? null,
    blogCategoryDropdownData,
    isCategoriesLoading,
    handleCategoryChange,
    subCategoryId: filters.subCategoryId ?? null,
    blogSubCategoryDropdownData,
    isSubCategoriesLoading,
    handleSubCategoryChange,
    dateRange,
    handleDateRangeChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
  };
};

export default useContainer;
