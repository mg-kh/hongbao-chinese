import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useDisclosure } from "@mantine/hooks";
import { useState } from "react";
import { TFeedbackPage } from "@/app/[locale]/(dashboard)/dashboard/users/feedbacks/types/feedback.type";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const [importOpened, { open: openImport, close: closeImport }] =
    useDisclosure(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const params = { page, limit };

  // Key stays prefixed with "feedback" so the drawer/import invalidations
  // still refresh every page.
  const { data, isLoading } = useApiQuery<
    { data: TFeedbackPage },
    TFeedbackPage
  >({
    url: `dashboard/feedback`,
    key: ["feedback", params],
    params,
    select: (res) => res?.data,
    // Keep the current rows on screen while the next page loads.
    placeholderData: (prev) => prev,
  });

  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };

  return {
    open,
    opened,
    feedbacks: data?.items ?? [],
    isLoading,
    importOpened,
    openImport,
    closeImport,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
  };
};

export default useContainer;
