import { useParams } from "next/navigation";
import { useMemo } from "react";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { toSubscriptionAccessError } from "@/hooks/global-data-fetching/useMySubscription";
import { TCourseDetail } from "@/hooks/global-data-fetching/useCourseDetail";

export const learnCourseDetailKey = (courseId?: string | string[]) => [
  "learn-course-detail",
  courseId,
];

const selectData = (data: { data: TCourseDetail }) => data?.data;

/**
 * Course detail for the learn pages. The API refuses with a 403 when the
 * user has no active access, and `accessError` says why (expired, pending,
 * not subscribed).
 */
const useLearnCourseDetail = () => {
  const { courseId } = useParams();
  const {
    data: courseDetail,
    error,
    isFetching,
    isLoading,
  } = useApiQuery<{ data: TCourseDetail }, TCourseDetail>({
    url: `learn/course-detail/${courseId}`,
    enabled: !!courseId,
    select: selectData,
    key: learnCourseDetailKey(courseId),
    // Shared by the gate, navigator and every learn page; without a staleTime
    // each newly mounted consumer refetches. It carries no completion state,
    // so progress changes don't need to invalidate it.
    staleTime: 5 * 60 * 1000,
    // A failed fetch must not be retried every time a consumer mounts: the
    // gate unmounts its children while loading, so that would loop forever.
    retryOnMount: false,
  });

  const accessError = useMemo(() => toSubscriptionAccessError(error), [error]);

  return {
    courseDetail,
    accessError,
    error,
    isFetching,
    isLoading,
  };
};

export default useLearnCourseDetail;
