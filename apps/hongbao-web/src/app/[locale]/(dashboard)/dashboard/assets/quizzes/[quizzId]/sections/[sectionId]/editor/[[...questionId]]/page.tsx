"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { DASHBOARD, QUIZZES_LIST } from "@/constants/DashboardRoutes";
import { Group, Stack } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/[quizzId]/[sectionId]/editor/[[...questionId]]/useContainer";
import QuestionEngineEditor from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuestionEngineEditor/QuestionEngineEditor";

/** Adds or edits a question inside a course quiz's section. */
const QuestionEditor = () => {
  const { quizzId, sectionId, sectionDetail } = useContainer();
  return (
    <Stack p={10} className="min-h-[calc(100vh-60px)]">
      <Group justify="space-between">
        <CustomBreadCrumb
          title={`Questions Editor (${sectionDetail?.title || "-"})`}
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Quizzes", href: QUIZZES_LIST, isActive: true },
            {
              label: "Questions",
              href: `${QUIZZES_LIST}/${quizzId}/questions`,
              isActive: true,
            },
            {
              label: sectionDetail?.title || "Section",
              href: `${QUIZZES_LIST}/${quizzId}/sections/${sectionId}`,
              isActive: true,
            },
            { label: "Questions Editor", href: "", isActive: false },
          ]}
        />
      </Group>
      <QuestionEngineEditor />
    </Stack>
  );
};

export default QuestionEditor;
