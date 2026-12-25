"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import SectionDetailPage from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/[quizzId]/[sectionId]/components/SectionDetailPage/SectionDetailPage";
import { DASHBOARD, MOCK_TEST_LIST } from "@/constants/DashboardRoutes";
import { useParams } from "next/navigation";

const SectionDetail = () => {
  const { mockTestId, quizzId, sectionId } = useParams();
  return (
    <EditDrawerProvider>
      <SectionDetailPage
        editorPath={`/dashboard/assets/mock-tests/${mockTestId}/quizzes/${quizzId}/${sectionId}/editor`}
        breadcrumbs={[
          { label: "Dashboard", href: DASHBOARD },
          { label: "Mock Test", href: MOCK_TEST_LIST },
          {
            label: "Quizzes",
            href: `/dashboard/assets/mock-tests/${mockTestId}/quizzes`,
          },
        ]}
      />
    </EditDrawerProvider>
  );
};

export default SectionDetail;
