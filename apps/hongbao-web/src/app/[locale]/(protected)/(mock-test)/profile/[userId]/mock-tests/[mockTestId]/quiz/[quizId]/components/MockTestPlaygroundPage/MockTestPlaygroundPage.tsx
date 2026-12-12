"use client";

import PlaygroundPage from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/PlaygroundPage";
import { TPlaygroundConfig } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import React from "react";

/** One question set of a mock test, in the exam playground. */
const MockTestPlaygroundPage: React.FC = () => {
  const t = useTranslations("MockTestPlay");
  const { userId, mockTestId, quizId } = useParams<{
    userId: string;
    mockTestId: string;
    quizId: string;
  }>();
  const backHref = `/profile/${userId}/mock-tests/${mockTestId}`;
  const mockTestsHref = `/profile/${userId}/my-purchases?type=mock-test`;

  const config: TPlaygroundConfig = {
    quizUrl: `learn/mock-test-detail/${mockTestId}/quiz/${quizId}`,
    submitUrl: `learn/mock-test-detail/${mockTestId}/quiz/${quizId}/submit`,
    queryKey: ["learn-mock-test-quiz", mockTestId, quizId],
    backHref,
    accessHref: mockTestsHref,
    breadcrumbs: (quiz) => [
      { label: t("breadcrumb_mock_tests"), href: mockTestsHref },
      ...(quiz.mockTest ? [{ label: quiz.mockTest.title, href: backHref }] : []),
    ],
    eyebrow: (quiz) => quiz.mockTest?.title,
    labels: {
      back: t("back_to_sets"),
      notFoundTitle: t("not_found_title"),
      notFoundDescription: t("not_found_description"),
      errorTitle: t("error_title"),
      noQuestionsDescription: t("no_questions_description"),
    },
  };

  return <PlaygroundPage config={config} />;
};

export default MockTestPlaygroundPage;
