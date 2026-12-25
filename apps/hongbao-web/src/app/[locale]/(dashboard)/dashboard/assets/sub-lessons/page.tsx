"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import SubLessonPage from "@/app/[locale]/(dashboard)/dashboard/assets/sub-lessons/components/SubLessonPage/SubLessonPage";

const SubLessons = () => {
  return (
    <EditDrawerProvider>
      <SubLessonPage />
    </EditDrawerProvider>
  );
};

export default SubLessons;
