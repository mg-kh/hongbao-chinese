import useLearnMockTestDetail from "@/hooks/global-data-fetching/useLearnMockTestDetail";
import { format } from "date-fns";
import { useParams } from "next/navigation";

const useContainer = () => {
  const { userId, mockTestId } = useParams();
  const { mockTestDetail, accessError, isLoading } = useLearnMockTestDetail();

  return {
    isLoading,
    accessError,
    mockTestDetail,
    quizzes: mockTestDetail?.quizzes ?? [],
    accessUntil: mockTestDetail?.expiredAt
      ? format(new Date(mockTestDetail.expiredAt), "dd MMM yyyy")
      : null,
    profileHref: `/profile/${userId}`,
    mockTestsHref: `/profile/${userId}/my-purchases?type=mock-test`,
    playHref: (quizId: string) =>
      `/profile/${userId}/mock-tests/${mockTestId}/quiz/${quizId}`,
  };
};

export default useContainer;
