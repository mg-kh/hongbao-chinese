import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useEnterSearch from "@/hooks/useEnterSearch";
import { DatesRangeValue } from "@mantine/dates";
import { useState } from "react";
import { TPurchaseRes } from "@/app/[locale]/(dashboard)/dashboard/users/purchases/types/purchases.type";
import useBankAccountOptions from "@/app/[locale]/(dashboard)/dashboard/users/purchases/hooks/useBankAccountOptions";

interface Props {
  /** e.g. `dashboard/purchases/approved` */
  url: string;
  /** Query key; usePurchaseActions invalidates it after approve / reject. */
  queryKey: string;
}

/** One purchases tab: its order list, search, date / payment filters and paging. */
const usePurchaseOrders = ({ url, queryKey }: Props) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<string>(DEFAULT_PAGE_SIZE);
  // Searches on Enter only; a new search goes back to page 1.
  const {
    search,
    inputProps: searchInputProps,
    reset: resetSearch,
  } = useEnterSearch(() => setPage(1));
  // What the date picker shows, including a half-picked range.
  const [dateRange, setDateRange] = useState<DatesRangeValue>([null, null]);
  const [start, end] = dateRange;
  // Only a full range filters; the first click of a pick is [start, null].
  const hasDateRange = !!start && !!end;
  const [bankAccountId, setBankAccountId] = useState<string | null>(null);
  const { bankAccountOptions, isBankAccountsLoading } = useBankAccountOptions();

  const params = {
    page,
    limit,
    ...(search && { search }),
    ...(hasDateRange && { start_date: String(start), end_date: String(end) }),
    ...(bankAccountId && { bank_account_id: bankAccountId }),
  };

  const { data, isLoading, isFetching } = useApiQuery<
    { data: TPurchaseRes },
    TPurchaseRes
  >({
    url,
    key: queryKey,
    params,
    select: (res) => res?.data,
    // Keep the current rows on screen while the next page loads.
    placeholderData: (prev) => prev,
  });

  const handleDateRangeChange = (range: DatesRangeValue) => {
    setDateRange(range);
    const [s, e] = range;
    if (!!s === !!e) setPage(1);
  };

  const handleBankAccountChange = (value: string | null) => {
    setBankAccountId(value);
    setPage(1);
  };

  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };

  const clearFilters = () => {
    resetSearch();
    setDateRange([null, null]);
    setBankAccountId(null);
    setPage(1);
  };

  return {
    orders: data?.items ?? [],
    total: data?.total ?? 0,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
    isLoading,
    isFetching,
    page,
    setPage,
    limit,
    handleLimitChange,
    searchInputProps,
    dateRange,
    handleDateRangeChange,
    bankAccountId,
    bankAccountOptions,
    isBankAccountsLoading,
    handleBankAccountChange,
    hasFilters: !!search || hasDateRange || !!bankAccountId,
    clearFilters,
  };
};

export type TPurchaseOrders = ReturnType<typeof usePurchaseOrders>;

export default usePurchaseOrders;
