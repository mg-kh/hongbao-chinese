"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import CoursesPage from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/CoursesPage/CoursesPage";

const Courses = () => {
  return (
    <EditDrawerProvider>
      <CoursesPage />
    </EditDrawerProvider>
  );
};

export default Courses;
