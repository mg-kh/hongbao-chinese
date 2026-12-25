import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TCardListRes } from "@/app/[locale]/(dashboard)/dashboard/assets/card/types/card.type";

type TCardFilter = {
  flashcardId?: string | null;
  /** Chinese word or pinyin (tones and spaces ignored). */
  search?: string;
  page?: number;
  limit?: number | string;
};

const useCards = ({
  flashcardId,
  search,
  page = 1,
  limit = 10,
}: TCardFilter = {}) => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TCardListRes },
    TCardListRes
  >({
    url: `dashboard/card`,
    key: "card",
    params: {
      page,
      limit,
      ...(flashcardId && { flashcardId }),
      ...(search && { search }),
    },
    select: (res) => res?.data,
    // keep the current rows on screen while a new search / page loads
    placeholderData: (prev) => prev,
  });

  return {
    data: data?.items || [],
    totalPages: data?.totalPage || 1,
    total: data?.total || 0,
    isLoading,
    isFetching,
  };
};

export default useCards;
