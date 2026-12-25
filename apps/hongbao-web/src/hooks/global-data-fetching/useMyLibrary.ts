import useApiQuery from "@/hooks/fetching/useApiQuery";
import type { LibraryItem, ProductType } from "@repo/shared";
import { keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";

const PAGE_LIMIT = 12;

type TLibraryRes = {
  items: LibraryItem[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
  /** Enrolled items per type; ignores the selected type. */
  counts: Record<ProductType, number>;
};

/**
 * The courses, mock tests and flashcard decks the user enrolled in, one page
 * at a time, marked with whether they can open it now (`subscription/library`). Shared by the
 * profile overview (counts only, `limit: 1`) and the My learning page.
 */
const useMyLibrary = (
  initialType: ProductType = "all",
  limit: number = PAGE_LIMIT,
) => {
  const [page, setPage] = useState(1);
  const [type, setTypeState] = useState<ProductType>(initialType);

  /** Switching type starts over from the first page. */
  const setType = (value: ProductType) => {
    setTypeState(value);
    setPage(1);
  };

  const { data, isLoading, isFetching } = useApiQuery<
    { data: TLibraryRes },
    TLibraryRes
  >({
    url: "subscription/library",
    key: ["my-subscription", "library", type, page, limit],
    params: { page, limit, type },
    select: (res) => res?.data,
    placeholderData: keepPreviousData,
    // Enrolling invalidates it (see `useEnroll`).
    staleTime: 60_000,
  });

  return {
    items: data?.items ?? [],
    total: data?.total ?? 0,
    counts: data?.counts ?? {
      all: 0,
      course: 0,
      "mock-test": 0,
      flashcard: 0,
    },
    isLoading,
    isFetching,
    page,
    setPage,
    totalPages: data?.totalPage || 1,
    type,
    setType,
  };
};

export default useMyLibrary;
