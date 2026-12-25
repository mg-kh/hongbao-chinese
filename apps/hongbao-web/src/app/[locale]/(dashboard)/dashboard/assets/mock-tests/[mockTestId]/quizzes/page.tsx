"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import QuizListPage from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/components/QuizListPage/QuizListPage";

const MockTestQuizzes = () => {
  return (
    <EditDrawerProvider>
      <QuizListPage />
    </EditDrawerProvider>
  );
};

export default MockTestQuizzes;
