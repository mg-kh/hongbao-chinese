"use client";

import PageComponent from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/PageComponent";
import { playableQuizKey } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/useContainer";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import PlaygroundPage from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/PlaygroundPage";
import {
  TMockTestQuiz,
  TPlaygroundConfig,
} from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { addCompletedToCache } from "@/hooks/global-data-fetching/useCompletedProgress";
import { completedQuizzesKey } from "@/hooks/global-data-fetching/useCompletedQuizzes";
import { learningActivityKey } from "@/hooks/global-data-fetching/useLearningActivity";
import useLearnCourseDetail from "@/hooks/global-data-fetching/useLearnCourseDetail";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import React from "react";

interface Props {
  /** The quiz is attached to the course itself, not a lesson. */
  isFinalAssessment: boolean;
}

/**
 * A course quiz, picked by shape: with sections it plays like a mock test
 * (timed parts, a question map) and is graded by the API. Without, it uses
 * the regular one-question-at-a-time page - graded by the API for the final
 * assessment, locally for lesson and sub lesson quizzes.
 */
const PlayableQuizPage: React.FC<Props> = ({ isFinalAssessment }) => {
  const t = useTranslations("MockTestPlay");
  const tf = useTranslations("MockTestPlay.FinalAssessment");
  const tc = useTranslations("Learn.Common");
  const { userId, courseId, quizId } = useParams<{
    userId: string;
    courseId: string;
    quizId: string;
  }>();
  const { courseDetail } = useLearnCourseDetail();
  const queryClient = useQueryClient();

  const courseHref = `/profile/${userId}/learn/${courseId}`;
  const courseTitle = courseDetail?.title;

  const quizUrl = `learning-progress/quiz/${quizId}/play`;
  // Same query as the playground and quiz page, so it's fetched once.
  const { data: quiz, isLoading } = useApiQuery<
    { data: TMockTestQuiz },
    TMockTestQuiz
  >({
    url: quizUrl,
    key: playableQuizKey(quizId),
    enabled: !!quizId,
    retry: false,
    select: (res) => res?.data,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const config: TPlaygroundConfig = {
    quizUrl,
    submitUrl: `learning-progress/quiz/${quizId}/submit`,
    queryKey: playableQuizKey(quizId),
    backHref: courseHref,
    breadcrumbs: (quiz) => [
      {
        label: tc("my_courses"),
        href: `/profile/${userId}/my-purchases?type=course`,
      },
      {
        label: quiz.course?.title ?? courseTitle ?? tc("course"),
        href: courseHref,
      },
    ],
    eyebrow: () => (isFinalAssessment ? tf("eyebrow") : tc("quiz")),
    labels: {
      back: tf("back_to_course"),
      notFoundTitle: tf("not_found_title"),
      notFoundDescription: tf("not_found_description"),
      errorTitle: tf("error_title"),
      noQuestionsDescription: t("no_questions_description"),
    },
    // The server marks the quiz complete on submit; mirror that locally.
    onSubmitted: () => {
      addCompletedToCache(queryClient, completedQuizzesKey(userId), quizId);
      queryClient.invalidateQueries({ queryKey: learningActivityKey(userId) });
    },
  };

  if (isLoading) return <LoaderComponent h={320} />;

  // Sections left empty don't count - the playground would skip them anyway.
  const hasSections = !!quiz?.sections.some((s) => s.questions.length > 0);
  // Errors (not found, network) are shown by the playground's own states.
  if (quiz && !hasSections) {
    return <PageComponent finalAssessment={isFinalAssessment} />;
  }
  return <PlaygroundPage config={config} />;
};

export default PlayableQuizPage;
