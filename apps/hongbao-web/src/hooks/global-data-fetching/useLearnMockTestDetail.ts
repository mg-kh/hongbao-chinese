import { isAxiosError } from "axios";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import useApiQuery from "@/hooks/fetching/useApiQuery";

/** `errors.code` of the 403 from `learn/mock-test-detail/:id`. */
export type TMockTestAccessErrorCode =
  "ENROLLMENT_EXPIRED" | "ENROLLMENT_PENDING" | "NOT_ENROLLED";

export type TMockTestAccessError = {
  code: TMockTestAccessErrorCode;
  expiredAt: string | null;
};

export type TLearnMockTestQuiz = {
  id: string;
  title: string;
  description: string | null;
  questionCount: number;
};

/** An enrolled user's view of a mock test: its old question sets. */
export type TLearnMockTestDetail = {
  id: string;
  title: string;
  description: string | null;
  category: { id: string; name: string } | null;
  /** Null means lifetime access. */
  expiredAt: string | null;
  /** Old question sets in the test, in creation order. */
  quizzes: TLearnMockTestQuiz[];
  /** Total questions across every quiz. */
  questionCount: number;
};

/** Pull the access error out of a 403 response, if that's what failed. */
export const toAccessError = (error: unknown): TMockTestAccessError | null => {
  if (!isAxiosError(error) || error.response?.status !== 403) return null;
  const errors = (error.response.data as { errors?: TMockTestAccessError })
    ?.errors;
  return errors?.code ? errors : null;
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
    // A 403 won't change by retrying.
    retry: (count, err) => !toAccessError(err) && count < 2,
  });

  const accessError = useMemo(() => toAccessError(error), [error]);

  return { mockTestDetail, accessError, error, isLoading };
};

export default useLearnMockTestDetail;
