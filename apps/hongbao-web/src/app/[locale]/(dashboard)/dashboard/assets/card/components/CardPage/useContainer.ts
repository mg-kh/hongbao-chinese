import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useDisclosure } from "@mantine/hooks";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCards from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCards";
import useFlashcards from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFlashcards";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useEnterSearch from "@/hooks/useEnterSearch";

type TCardPageFilter = { flashcardId: string | null };

const EMPTY_FILTER: TCardPageFilter = { flashcardId: null };

const useContainer = () => {
  const filterForm = useForm<TCardPageFilter>({
    mode: "onChange",
    defaultValues: EMPTY_FILTER,
  });
  const flashcardId = filterForm.watch("flashcardId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });
  // Searches on Enter only; the effect below resets the page.
  const {
    search: appliedSearch,
    inputProps: searchInputProps,
    reset: resetSearch,
  } = useEnterSearch();

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [flashcardId, appliedSearch]);

  const { open, opened } = useEditDrawer();
  const [importOpened, { open: openImport, close: closeImport }] =
    useDisclosure(false);
  const {
    data: cardRes,
    isLoading,
    isFetching,
    totalPages,
    total,
  } = useCards({
    flashcardId,
    search: appliedSearch,
    page: params.page,
    limit: params.limit,
  });
  const { flashcardDropdownData, isLoading: flashcardDropdownDataLoading } =
    useFlashcards();

  return {
    searchInputProps,
    hasFilters: !!appliedSearch || !!flashcardId,
    clearFilters: () => {
      resetSearch();
      filterForm.reset(EMPTY_FILTER);
    },
    open,
    opened,
    cardRes,
    isLoading,
    isFetching,
    total,
    filterForm,
    flashcardDropdownData,
    flashcardDropdownDataLoading,
    params,
    setParams,
    totalPages,
    importOpened,
    openImport,
    closeImport,
  };
};

export default useContainer;
