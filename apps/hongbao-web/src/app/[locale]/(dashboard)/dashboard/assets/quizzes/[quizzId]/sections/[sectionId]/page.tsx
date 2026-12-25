"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import SectionDetailPage from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/[quizzId]/[sectionId]/components/SectionDetailPage/SectionDetailPage";
import { DASHBOARD, QUIZZES_LIST } from "@/constants/DashboardRoutes";
import { useParams } from "next/navigation";

/** A course quiz's section: its questions, time limit and audio. */
const SectionDetail = () => {
  const { quizzId, sectionId } = useParams();
  return (
    <EditDrawerProvider>
      <SectionDetailPage
        editorPath={`${QUIZZES_LIST}/${quizzId}/sections/${sectionId}/editor`}
        breadcrumbs={[
          { label: "Dashboard", href: DASHBOARD },
          { label: "Quizzes", href: QUIZZES_LIST },
          { label: "Questions", href: `${QUIZZES_LIST}/${quizzId}/questions` },
        ]}
      />
    </EditDrawerProvider>
  );
};

export default SectionDetail;
