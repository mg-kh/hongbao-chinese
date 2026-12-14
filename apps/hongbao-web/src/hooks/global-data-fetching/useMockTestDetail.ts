import type { ProductPromotion } from "@repo/shared";
import { useParams } from "next/navigation";
import useApiQuery from "@/hooks/fetching/useApiQuery";

export type TMockTestDetailQuiz = {
  id: string;
  title: string;
  description: string | null;
};

/**
 * Public pre-purchase preview from `mock-test-detail/:id` - the test's info
 * and the old question sets it includes, never question content or answers.
 */
export type TMockTestDetail = {
  id: string;
  title: string;
  description: string | null;
  /** Cover image; the page skips the cover when missing. */
  imageUrl: string | null;
  /** Price for `perTime` months of access. */
  price: number | null;
  /** Live promotion; `price` stays the list price. */
  promotion?: ProductPromotion | null;
  perTime: number | null;
  category: { id: string; name: string } | null;
  /** Old question sets in the test, in creation order. */
  quizzes: TMockTestDetailQuiz[];
  /** Total questions across every quiz. */
  questionCount: number;
};

const useMockTestDetail = () => {
  const { mockTestId } = useParams();
  const {
    data: mockTestDetail,
    isFetching,
    isLoading,
  } = useApiQuery<{ data: TMockTestDetail }, TMockTestDetail>({
    url: `mock-test-detail/${mockTestId}`,
    enabled: !!mockTestId,
    select: (data) => data?.data,
    key: ["mock-test-detail", mockTestId],
  });

  return {
    mockTestDetail,
    isFetching,
    isLoading,
  };
};

export default useMockTestDetail;
