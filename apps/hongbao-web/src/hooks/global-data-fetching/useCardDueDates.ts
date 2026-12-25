import useApiQuery from "@/hooks/fetching/useApiQuery";
import type { QueryClient } from "@tanstack/react-query";

type TCardDueDate = {
  cardId: string;
  /** ISO date - the card is due from this moment. */
  dueAt: string;
};
type TDueDatesResponse = { data: TCardDueDate[] };

export const CARD_DUE_DATES_KEY = ["card-due-dates"];

const EMPTY: TCardDueDate[] = [];
const selectData = (res: TDueDatesResponse) => res?.data;

/**
 * When each card the user has rated is due (`card-review/due-dates`). For the
 * navbar's "cards due" dot, which is on every page: `useMyFlashcards` would
 * download every deck with all its cards for it.
 */
const useCardDueDates = () => {
  const { data } = useApiQuery<TDueDatesResponse, TCardDueDate[]>({
    url: "card-review/due-dates",
    key: CARD_DUE_DATES_KEY,
    select: selectData,
    // Ratings are written into the cache (see `useReviewCard`).
    staleTime: 5 * 60_000,
  });

  return { dueDates: data ?? EMPTY };
};

export default useCardDueDates;

/** Records a card's new due date in the cached list instead of refetching it. */
export const setCardDueDateInCache = (
  queryClient: QueryClient,
  next: TCardDueDate,
) => {
  queryClient.setQueryData<TDueDatesResponse>(CARD_DUE_DATES_KEY, (old) => {
    if (!old?.data) return old;
    const others = old.data.filter((d) => d.cardId !== next.cardId);
    return { ...old, data: [...others, next] };
  });
};
