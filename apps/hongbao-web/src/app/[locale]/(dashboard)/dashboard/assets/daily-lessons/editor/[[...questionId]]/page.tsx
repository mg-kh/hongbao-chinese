"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import {
  DAILY_LESSON_LIST,
  DASHBOARD,
  MOCK_TEST_LIST,
} from "@/constants/DashboardRoutes";
import { Group, Stack } from "@mantine/core";
import { DAILY_LESSON_QUESTION_TYPES } from "@repo/shared";
import QuestionEngineEditor from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/QuestionEngineEditor";
import { TQuestionEditorConfig } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/types";

/** Daily lessons are kept light: multiple choice and true/false only. */
const config: TQuestionEditorConfig = {
  types: [...DAILY_LESSON_QUESTION_TYPES],
  detailUrl: (id) => `dashboard/daily-lesson/${id}`,
  saveUrl: (id) =>
    id ? `dashboard/daily-lesson/${id}` : "dashboard/daily-lesson",
  backHref: DAILY_LESSON_LIST,
};

const DailyLessonEditor = () => {
  return (
    <Stack p={10} className="min-h-[calc(100vh-60px)]">
      <Group justify="space-between">
        <CustomBreadCrumb
          title="Daily Lesson Editor"
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Mock Test", href: MOCK_TEST_LIST, isActive: true },
            {
              label: "Daily Lessons",
              href: DAILY_LESSON_LIST,
              isActive: true,
            },
            { label: "Editor", href: "", isActive: false },
          ]}
        />
      </Group>
      <QuestionEngineEditor config={config} />
    </Stack>
  );
};

export default DailyLessonEditor;
