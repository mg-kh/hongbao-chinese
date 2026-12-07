import { USER_DETAIL } from "@/constants/DashboardRoutes";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useRouter } from "@/i18n/navigation";
import { DatesRangeValue } from "@mantine/dates";
import { useState } from "react";
import useEnterSearch from "@/hooks/useEnterSearch";
import { TDashboardUserPage } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";

const useContainer = () => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  // Searches on Enter only; a new search goes back to page 1.
  const {
    search,
    inputProps: searchInputProps,
    reset: resetSearch,
  } = useEnterSearch(() => setPage(1));
  const [role, setRole] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<{
    start_date: string | null;
    end_date: string | null;
  }>({ start_date: null, end_date: null });
  // What the date picker shows, including a half-picked range.
  const [pickerRange, setPickerRange] = useState<DatesRangeValue>([null, null]);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  // Empty values are dropped so they don't reach the API as `?search=`.
  const params = {
    ...(search && { search: search }),
    ...(role && { role }),
    ...(dateRange.start_date && { start_date: dateRange.start_date }),
    ...(dateRange.end_date && { end_date: dateRange.end_date }),
    page,
    limit,
  };

  const { data, isLoading, isFetching } = useApiQuery<
    { data: TDashboardUserPage },
    TDashboardUserPage
  >({
    url: "dashboard/users",
    key: ["users", params],
    params,
    select: (res) => res?.data,
    // Keep the current rows on screen while the next page loads.
    placeholderData: (prev) => prev,
  });

  // Any filter change can shrink the result set, so go back to page 1.
  const handleRoleChange = (value: string | null) => {
    setRole(value);
    setPage(1);
  };

  // DateRangeInput yields "YYYY-MM-DD" strings. The first click of a pick
  // emits [start, null]; skip it so a half-picked range doesn't send its own
  // request. Clearing ([null, null]) and full ranges still apply.
  const handleDateRangeChange = (range: DatesRangeValue) => {
    setPickerRange(range);
    const [start, end] = range;
    if (!!start !== !!end) return;
    setDateRange({
      start_date: start ? String(start) : null,
      end_date: end ? String(end) : null,
    });
    setPage(1);
  };

  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };

  const clearFilters = () => {
    resetSearch();
    setRole(null);
    setDateRange({ start_date: null, end_date: null });
    setPickerRange([null, null]);
    setPage(1);
  };

  const openDetail = (userId: string) => router.push(USER_DETAIL(userId));

  return {
    users: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    openDetail,
    hasFilters: !!search || !!role || !!dateRange.start_date,
    clearFilters,
    searchInputProps,
    role,
    handleRoleChange,
    pickerRange,
    handleDateRangeChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
  };
};

export default useContainer;
