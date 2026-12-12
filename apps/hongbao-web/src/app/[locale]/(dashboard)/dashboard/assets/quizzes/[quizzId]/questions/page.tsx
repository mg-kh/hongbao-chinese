"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import { DASHBOARD, QUIZZES_LIST } from "@/constants/DashboardRoutes";
import { ActionIcon, Box, Button, Group } from "@mantine/core";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { TQuestion } from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/types/question.type";
import QuestionTypeBadge from "@/components/MiscellaneousComponents/QuestionTypeBadge/QuestionTypeBadge";
import QuestionPreviewCell from "@/components/MiscellaneousComponents/QuestionPreviewCell/QuestionPreviewCell";
import QuestionOverviewButton from "@/components/MiscellaneousComponents/QuestionOverviewButton/QuestionOverviewButton";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/[quizzId]/questions/useContainer";
import QuizSectionsPanel from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/[quizzId]/questions/components/QuizSectionsPanel/QuizSectionsPanel";

const Questions = () => {
  const {
    router,
    questions,
    isLoading,
    opened,
    close,
    open,
    handleDelete,
    isPending,
  } = useContainer();
  return (
    <>
      <DeleteDialog
        opened={opened}
        onClose={() => {
          close();
        }}
        handleConfirm={() => {
          handleDelete();
        }}
        isLoading={isPending}
      />
      <Box p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Questions"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Quizzes", href: QUIZZES_LIST, isActive: true },
              { label: "Questions", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={(e) => {
              router.push("questions/editor");
            }}
          >
            Create New Question
          </Button>
        </Group>

        <QuizSectionsPanel />

        <Box pt={10}>
          {isLoading ? (
            <LoaderComponent />
          ) : (
            <CustomTable<TQuestion>
              onTableRowClick={(d) => {
                router.push(`questions/editor/${d?.id}`);
              }}
              rows={questions || []}
              columns={[
                {
                  id: "overview",
                  header: "Overview",
                  element: (v) => <QuestionOverviewButton question={v} />,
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
                  id: "action",
                  header: "Actions",
                  headerClass: "text-right!",
                  element: (v) => {
                    return (
                      <Group justify="end" gap={4} wrap="nowrap">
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
                          onClick={() => {
                            router.push(`questions/editor/${v?.id}`);
                          }}
                          variant="transparent"
                        >
                          <IconPencil />
                        </ActionIcon>
                      </Group>
                    );
                  },
                },
              ]}
            />
          )}
        </Box>
      </Box>
    </>
  );
};

export default Questions;
