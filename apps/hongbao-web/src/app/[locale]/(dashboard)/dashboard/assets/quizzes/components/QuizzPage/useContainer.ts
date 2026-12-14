import useApiQuery from "@/hooks/fetching/useApiQuery";
import useEnterSearch from "@/hooks/useEnterSearch";
import { useRouter } from "@/i18n/navigation";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TQuiz } from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/types/quiz.type";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  // Searches on Enter; emptying the box shows every quiz again.
  const {
    search,
    inputProps: searchInputProps,
    reset: resetSearch,
  } = useEnterSearch();

  const {
    data: quizzes,
    isLoading,
    isFetching,
  } = useApiQuery<{ data: TQuiz[] }, TQuiz[]>({
    url: `dashboard/quiz`,
    key: "quiz",
    // Empty values are dropped so they don't reach the API as `?search=`.
    params: search ? { search } : undefined,
    select: (data) => data?.data,
  });

  return {
    open,
    opened,
    quizzes,
    isLoading,
    isFetching,
    searchInputProps,
    hasFilters: !!search,
    clearFilters: resetSearch,
  };
};

export default useContainer;
