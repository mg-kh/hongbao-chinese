"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import QuizzPage from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuizzPage/QuizzPage";

const SubLessons = () => {
  return (
    <EditDrawerProvider>
      <QuizzPage />
    </EditDrawerProvider>
  );
};

export default SubLessons;
