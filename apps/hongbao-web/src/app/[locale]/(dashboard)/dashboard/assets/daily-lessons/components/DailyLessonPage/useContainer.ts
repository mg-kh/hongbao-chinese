import useApiQuery from "@/hooks/fetching/useApiQuery";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useDisclosureAtom from "@/hooks/useDisclosureAtom";
import { useRouter } from "@/i18n/navigation";
import { DeleteDialogAtom } from "@/store/general.store";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import { useState } from "react";
import { TDailyLessonListRes } from "@/app/[locale]/(dashboard)/dashboard/assets/daily-lessons/types/daily-lesson.type";

const KEY = "dashboard-daily-lessons";

const useContainer = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { request } = useBaseRequest();
  const { open, opened, close, currentValue } =
    useDisclosureAtom(DeleteDialogAtom);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  // Key stays prefixed with KEY so delete / toggle invalidations still
  // refresh every page.
  const { data, isLoading } = useApiQuery<
    { data: TDailyLessonListRes },
    TDailyLessonListRes
  >({
    url: "dashboard/daily-lesson",
    key: [KEY, page, limit],
    params: { page, limit },
    select: (res) => res?.data,
    // keep the current rows on screen while the next page loads
    placeholderData: (prev) => prev,
  });

  const handleLimitChange = (value: string) => {
    setLimit(value);
    setPage(1);
  };

  const { mutate: deleteItem, isPending } = useMutationQuery({
    method: "delete",
    url: `dashboard/daily-lesson/${currentValue}`,
    invalidateKeys: [KEY],
  });

  // The row id changes per call, so this can't use useMutationQuery (its
  // url is fixed when the hook renders).
  const {
    mutate: toggleActive,
    isPending: isToggling,
    variables: toggling,
  } = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      request({
        url: `dashboard/daily-lesson/${id}`,
        method: "patch",
        data: { isActive },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
    onError: (e: TErrorOptions) => showErrorNoti(e.message),
  });

  const handleDelete = () => {
    deleteItem(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          close();
        },
        onError: (e: TErrorOptions) => showErrorNoti(e.message),
      },
    );
  };

  return {
    router,
    dailyLessons: data?.items || [],
    isLoading,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: data?.totalPage || 1,
    open,
    opened,
    close,
    handleDelete,
    isPending,
    toggleActive,
    /** Row whose Active switch is saving. */
    togglingId: isToggling ? toggling?.id : undefined,
  };
};

export default useContainer;
