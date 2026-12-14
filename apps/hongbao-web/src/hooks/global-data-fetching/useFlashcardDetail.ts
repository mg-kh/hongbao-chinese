import type { ProductPromotion } from "@repo/shared";
import { useParams } from "next/navigation";
import useApiQuery from "@/hooks/fetching/useApiQuery";

/**
 * Public pre-purchase preview from `all-flashcards/:id` - the deck's info and
 * card count, never the cards themselves.
 */
export type TFlashcardDetail = {
  id: string;
  name: string;
  /** Cover image; the page skips the cover when missing. */
  imageUrl: string | null;
  /** One-off price for lifetime access. */
  price: number;
  /** Live promotion; `price` stays the list price. */
  promotion?: ProductPromotion | null;
  createdAt: string;
  category: { id: string; name: string } | null;
  cardCount: number;
};

const useFlashcardDetail = () => {
  const { flashcardId } = useParams();
  const {
    data: flashcardDetail,
    isFetching,
    isLoading,
  } = useApiQuery<{ data: TFlashcardDetail }, TFlashcardDetail>({
    url: `all-flashcards/${flashcardId}`,
    enabled: !!flashcardId,
    select: (data) => data?.data,
    key: ["flashcard-detail", flashcardId],
  });

  return {
    flashcardDetail,
    isFetching,
    isLoading,
  };
};

export default useFlashcardDetail;
