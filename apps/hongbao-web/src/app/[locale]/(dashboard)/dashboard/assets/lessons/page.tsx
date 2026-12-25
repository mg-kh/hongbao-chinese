"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import LessonPage from "@/app/[locale]/(dashboard)/dashboard/assets/lessons/components/LessonPage/LessonPage";

const Lesson = () => {
  return (
    <EditDrawerProvider>
      <LessonPage />
    </EditDrawerProvider>
  );
};

export default Lesson;
