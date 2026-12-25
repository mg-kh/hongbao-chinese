import { USER_DETAIL } from "@/constants/DashboardRoutes";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useEnterSearch from "@/hooks/useEnterSearch";
import { useRouter } from "@/i18n/navigation";
import { SubscriptionState } from "@repo/shared";
import { useState } from "react";
import { TDashboardSubscriptionPage } from "@/app/[locale]/(dashboard)/dashboard/users/subscriptions/types/subscription.type";

const useContainer = () => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  // Searches on Enter only; a new search goes back to page 1.
  const {
    search,
    inputProps: searchInputProps,
    reset: resetSearch,
  } = useEnterSearch(() => setPage(1));
  // Opens on active ones: the main use is "who has access now".
  const [status, setStatus] = useState<string | null>(SubscriptionState.ACTIVE);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  // Empty values are dropped so they don't reach the API as `?search=`.
  const params = {
    ...(search && { search }),
    ...(status && { status }),
    page,
    limit,
  };

  const { data, isLoading, isFetching } = useApiQuery<
    { data: TDashboardSubscriptionPage },
    TDashboardSubscriptionPage
  >({
    url: "dashboard/users/subscriptions",
    key: ["subscriptions", params],
    params,
    select: (res) => res?.data,
    // Keep the current rows on screen while the next page loads.
    placeholderData: (prev) => prev,
  });

  // Any filter change can shrink the result set, so go back to page 1.
  const handleStatusChange = (value: string | null) => {
    setStatus(value);
    setPage(1);
  };
  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };
  const clearFilters = () => {
    resetSearch();
    setStatus(null);
    setPage(1);
  };

  return {
    subscriptions: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    openUser: (userId: string) => router.push(USER_DETAIL(userId)),
    hasFilters: !!search || !!status,
    searchInputProps,
    clearFilters,
    status,
    handleStatusChange,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
  };
};

export default useContainer;
