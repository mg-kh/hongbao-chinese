"use client";

import PlayableQuizPage from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PlayableQuizPage/PlayableQuizPage";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import useLearnCourseDetail from "@/hooks/global-data-fetching/useLearnCourseDetail";
import { useParams } from "next/navigation";

/** Any quiz with sections plays like a mock test; the rest use the regular
 * one-question-at-a-time page (see PlayableQuizPage). */
const Page = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const { courseDetail, isLoading } = useLearnCourseDetail();

  if (isLoading) return <LoaderComponent h={320} />;

  // A quiz attached to the course itself is its final assessment.
  const isFinalAssessment = !!courseDetail?.quizzes?.some(
    (q) => q.id === quizId,
  );
  return <PlayableQuizPage isFinalAssessment={isFinalAssessment} />;
};

export default Page;
