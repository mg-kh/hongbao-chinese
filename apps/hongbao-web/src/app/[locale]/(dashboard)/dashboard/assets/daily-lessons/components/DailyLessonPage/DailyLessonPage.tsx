"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import TablePagination from "@/components/TablePagination/TablePagination";
import QuestionOverviewButton from "@/components/MiscellaneousComponents/QuestionOverviewButton/QuestionOverviewButton";
import QuestionPreviewCell from "@/components/MiscellaneousComponents/QuestionPreviewCell/QuestionPreviewCell";
import QuestionTypeBadge from "@/components/MiscellaneousComponents/QuestionTypeBadge/QuestionTypeBadge";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import {
  DAILY_LESSON_LIST,
  DASHBOARD,
  MOCK_TEST_LIST,
} from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group, Switch, Text } from "@mantine/core";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { TDailyLesson } from "@/app/[locale]/(dashboard)/dashboard/assets/daily-lessons/types/daily-lesson.type";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/daily-lessons/components/DailyLessonPage/useContainer";

/**
 * Pool of quick questions for the home page "Today's lesson": each visit
 * shows one active question at random.
 */
const DailyLessonPage = () => {
  const {
    router,
    dailyLessons,
    isLoading,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages,
    opened,
    close,
    open,
    handleDelete,
    isPending,
    toggleActive,
    togglingId,
  } = useContainer();

  return (
    <>
      <DeleteDialog
        opened={opened}
        onClose={close}
        handleConfirm={handleDelete}
        isLoading={isPending}
      />
      <Box p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Daily Lessons"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Mock Test", href: MOCK_TEST_LIST, isActive: true },
              { label: "Daily Lessons", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={() => router.push(`${DAILY_LESSON_LIST}/editor`)}
          >
            Create New Question
          </Button>
        </Group>
        <Text size="sm" c="dimmed" pt={6}>
          One active question is picked at random every time someone opens the
          home page.
        </Text>

        <Box pt={10}>
          <CustomTable<TDailyLesson>
            isLoading={isLoading}
            noOffset={(page - 1) * Number(limit)}
            footer={
              <TablePagination
                page={page}
                totalPages={totalPages}
                limit={limit}
                onPageChange={setPage}
                onLimitChange={handleLimitChange}
              />
            }
            onTableRowClick={(d) =>
              router.push(`${DAILY_LESSON_LIST}/editor/${d?.id}`)
            }
            rows={dailyLessons}
            columns={[
              {
                id: "overview",
                header: "Overview",
                element: (v) => <QuestionOverviewButton question={v} compact />,
                columnClass: "w-[90px]!",
              },
              {
                id: "question",
                header: "Question",
                element: (v) => <QuestionPreviewCell question={v} />,
              },
              {
                id: "type",
                header: "Question Type",
                element: (v) => <QuestionTypeBadge type={v?.type} />,
                columnClass: "min-w-[80px]! max-w-[120px]!",
              },
              {
                id: "isActive",
                header: "Active",
                element: (v) => (
                  <Switch
                    checked={v.isActive}
                    disabled={togglingId === v.id}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      toggleActive({
                        id: v.id,
                        isActive: e.currentTarget.checked,
                      })
                    }
                  />
                ),
                columnClass: "w-[90px]!",
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => (
                  <Group justify="end">
                    <ActionIcon
                      onClick={(e) => {
                        e.stopPropagation();
                        open(v?.id);
                      }}
                      variant="transparent"
                      color="red"
                    >
                      <IconTrash />
                    </ActionIcon>
                    <ActionIcon
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`${DAILY_LESSON_LIST}/editor/${v?.id}`);
                      }}
                      variant="transparent"
                    >
                      <IconPencil />
                    </ActionIcon>
                  </Group>
                ),
              },
            ]}
          />
        </Box>
      </Box>
    </>
  );
};

export default DailyLessonPage;
