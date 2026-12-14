import useApiQuery from "@/hooks/fetching/useApiQuery";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useRouter } from "@/i18n/navigation";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import { PROMOTION_DETAIL } from "@/constants/DashboardRoutes";
import { useDebouncedValue } from "@mantine/hooks";
import {
  keepPreviousData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { PromotionListItem, PromotionStatus } from "@repo/shared";
import { useState } from "react";
import { PROMOTION_KEYS } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

type TPaginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

export type TStatusFilter = "ALL" | PromotionStatus;

const SEARCH_DEBOUNCE_MS = 300;

const useContainer = () => {
  const router = useRouter();
  const { open, opened } = useEditDrawer();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [status, setStatus] = useState<TStatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebouncedValue(
    search.trim(),
    SEARCH_DEBOUNCE_MS,
  );

  const params = {
    page,
    limit: Number(limit),
    ...(status !== "ALL" && { status }),
    ...(debouncedSearch && { search: debouncedSearch }),
  };

  const { data, isLoading, isFetching } = useApiQuery<
    { data: TPaginated<PromotionListItem> },
    TPaginated<PromotionListItem>
  >({
    url: "dashboard/promotion",
    key: [PROMOTION_KEYS.list, params],
    params,
    select: (res) => res?.data,
    placeholderData: keepPreviousData,
  });

  const handleStatusChange = (value: string) => {
    setStatus(value as TStatusFilter);
    setPage(1);
  };
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const handleLimitChange = (value: string) => {
    setLimit(value);
    setPage(1);
  };
  const openDetail = (row: PromotionListItem) =>
    router.push(PROMOTION_DETAIL(row.id));

  const { request } = useBaseRequest();
  const queryClient = useQueryClient();
  const listKey = [PROMOTION_KEYS.list, params];
  const refreshAll = () =>
    Promise.all(
      [PROMOTION_KEYS.list, PROMOTION_KEYS.detail, PROMOTION_KEYS.products].map(
        (key) => queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

  // Flips the switch at once; rolls back if the API refuses (e.g. turning it
  // on would overlap another promotion holding the same product).
  const {
    mutate: setActive,
    variables: toggling,
    isPending: isToggling,
  } = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      request({
        url: `dashboard/promotion/${id}`,
        method: "patch",
        data: { isActive },
      }),
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<{
        data: TPaginated<PromotionListItem>;
      }>(listKey);
      queryClient.setQueryData<{ data: TPaginated<PromotionListItem> }>(
        listKey,
        (old) =>
          old && {
            ...old,
            data: {
              ...old.data,
              items: old.data.items.map((p) =>
                p.id === id ? { ...p, isActive } : p,
              ),
            },
          },
      );
      return { previous };
    },
    onError: (e, _vars, context) => {
      if (context?.previous)
        queryClient.setQueryData(listKey, context.previous);
      showErrorNoti(e.message);
    },
    onSuccess: (_res, { isActive }) =>
      showSuccessNoti(
        isActive ? "Promotion activated" : "Promotion deactivated",
      ),
    // Status (Live / Inactive...) is derived server-side, so refetch either way.
    onSettled: refreshAll,
  });

  const rowsOnPage = data?.items.length ?? 0;
  const [pendingDelete, setPendingDelete] = useState<PromotionListItem | null>(
    null,
  );
  const { mutate: deletePromotion, isPending: isDeleting } = useMutation({
    mutationFn: (id: string) =>
      request({ url: `dashboard/promotion/${id}`, method: "delete" }),
    onSuccess: async () => {
      showSuccessNoti("Promotion deleted");
      // Deleting the last row of a page steps back a page.
      if (rowsOnPage === 1 && page > 1) setPage(page - 1);
      setPendingDelete(null);
      await refreshAll();
    },
    onError: (e) => showErrorNoti(e.message),
  });

  return {
    rows: data?.items ?? [],
    totalPages: data?.totalPage ?? 1,
    isLoading,
    isFetching,
    page,
    setPage,
    limit,
    handleLimitChange,
    status,
    handleStatusChange,
    search,
    handleSearchChange,
    openCreate: () => open(),
    openEdit: (id: string) => open(id),
    openDetail,
    opened,
    toggleActive: (row: PromotionListItem, isActive: boolean) =>
      setActive({ id: row.id, isActive }),
    // `variables` outlives the request, so only while it's in flight.
    togglingId: isToggling ? toggling?.id : undefined,
    pendingDelete,
    askDelete: setPendingDelete,
    cancelDelete: () => setPendingDelete(null),
    confirmDelete: () => pendingDelete && deletePromotion(pendingDelete.id),
    isDeleting,
  };
};

export default useContainer;
