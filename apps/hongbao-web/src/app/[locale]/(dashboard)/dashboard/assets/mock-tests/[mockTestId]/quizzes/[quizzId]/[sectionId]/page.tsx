"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import SectionDetailPage from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/[quizzId]/[sectionId]/components/SectionDetailPage/SectionDetailPage";

const SectionDetail = () => {
  return (
    <EditDrawerProvider>
      <SectionDetailPage />
    </EditDrawerProvider>
  );
};

export default SectionDetail;
