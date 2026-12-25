import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import { setCardDueDateInCache } from "@/hooks/global-data-fetching/useCardDueDates";
import {
  MY_FLASHCARDS_KEY,
  type TCardReview,
  type TMyFlashcard,
} from "@/hooks/global-data-fetching/useMyFlashcards";
import type { TReviewCard } from "@repo/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type TReviewResponse = { data: { cardId: string; review: TCardReview } };

/** Raw `my-flashcards` responses: the list, or one deck (`my-flashcards/:id`). */
type TCachedFlashcards = { data: TMyFlashcard[] | TMyFlashcard } | undefined;

const withReview = (
  deck: TMyFlashcard,
  cardId: string,
  review: TCardReview,
): TMyFlashcard =>
  deck.cards.some((c) => c.id === cardId)
    ? {
        ...deck,
        cards: deck.cards.map((c) => (c.id === cardId ? { ...c, review } : c)),
      }
    : deck;

/**
 * Saves an Again / Hard / Good / Easy rating (`POST card-review`). The saved
 * schedule is written straight into every cached `my-flashcards` query and the
 * navbar's due dates rather than refetching, so rating cards quickly stays one
 * request per card.
 */
const useReviewCard = () => {
  const queryClient = useQueryClient();
  const { request } = useBaseRequest();

  return useMutation<TReviewResponse, Error, TReviewCard>({
    mutationFn: (data) =>
      request<TReviewResponse>({ url: "card-review", method: "POST", data }),
    onSuccess: ({ data: { cardId, review } }) => {
      setCardDueDateInCache(queryClient, { cardId, dueAt: review.dueAt });
      queryClient.setQueriesData<TCachedFlashcards>(
        { queryKey: MY_FLASHCARDS_KEY },
        (old) => {
          if (!old?.data) return old;
          return {
            ...old,
            data: Array.isArray(old.data)
              ? old.data.map((deck) => withReview(deck, cardId, review))
              : withReview(old.data, cardId, review),
          };
        },
      );
    },
  });
};

export default useReviewCard;
