import { useParams } from "next/navigation";
import { useMemo } from "react";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { toSubscriptionAccessError } from "@/hooks/global-data-fetching/useMySubscription";

export type TLearnMockTestQuiz = {
  id: string;
  title: string;
  description: string | null;
  questionCount: number;
};

/** A subscriber's view of a mock test: its old question sets. */
export type TLearnMockTestDetail = {
  id: string;
  title: string;
  description: string | null;
  category: { id: string; name: string } | null;
  /** When the subscription ends. */
  expiredAt: string;
  /** Old question sets in the test, in creation order. */
  quizzes: TLearnMockTestQuiz[];
  /** Total questions across every quiz. */
  questionCount: number;
};

/**
 * Mock test detail for the profile page. The API refuses with a 403 when the
 * user has no active access, and `accessError` says why.
 */
const useLearnMockTestDetail = () => {
  const { mockTestId } = useParams();
  const {
    data: mockTestDetail,
    error,
    isLoading,
  } = useApiQuery<{ data: TLearnMockTestDetail }, TLearnMockTestDetail>({
    url: `learn/mock-test-detail/${mockTestId}`,
    enabled: !!mockTestId,
    select: (data) => data?.data,
    key: ["learn-mock-test-detail", mockTestId],
    staleTime: 60_000,
    // A 403 won't change by retrying.
    retry: (count, err) => !toSubscriptionAccessError(err) && count < 2,
  });

  const accessError = useMemo(() => toSubscriptionAccessError(error), [error]);

  return { mockTestDetail, accessError, error, isLoading };
};

export default useLearnMockTestDetail;
