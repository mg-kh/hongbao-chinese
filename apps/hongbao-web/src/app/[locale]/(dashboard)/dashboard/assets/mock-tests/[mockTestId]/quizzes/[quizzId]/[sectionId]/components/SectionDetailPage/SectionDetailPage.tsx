"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import { DASHBOARD, MOCK_TEST_LIST } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import EditSectionDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/[quizzId]/[sectionId]/components/EditSectionDrawer/EditSectionDrawer";
import QuestionTypeBadge from "@/components/MiscellaneousComponents/QuestionTypeBadge/QuestionTypeBadge";
import QuestionPreviewCell from "@/components/MiscellaneousComponents/QuestionPreviewCell/QuestionPreviewCell";
import QuestionOverviewButton from "@/components/MiscellaneousComponents/QuestionOverviewButton/QuestionOverviewButton";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/[quizzId]/[sectionId]/components/SectionDetailPage/useContainer";
import { TQuestion } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/types/question.type";
import Link from "next/link";
import { pluralize } from "@/utils/pluralize";

const SectionDetailPage = () => {
  const { mockTestId, quizzId, sectionId } = useParams();
  const router = useRouter();
  const editorPath = `/dashboard/assets/mock-tests/${mockTestId}/quizzes/${quizzId}/${sectionId}/editor`;
  const {
    section,
    questions,
    isQuestionsLoading,
    open,
    opened,
    openDeleteDialog,
    isDeleteDialogOpened,
    closeDeleteDialog,
    handleDelete,
    isDeleting,
  } = useContainer();

  return (
    <Stack p={10}>
      <Group justify="space-between">
        <CustomBreadCrumb
          title={section.title}
          links={[
            { label: "Dashboard", href: DASHBOARD, isActive: true },
            { label: "Mock Test", href: MOCK_TEST_LIST, isActive: true },
            {
              label: "Quizzes",
              href: `/dashboard/assets/mock-tests/${mockTestId}/quizzes`,
              isActive: true,
            },
            { label: section.title, href: "", isActive: false },
          ]}
        />
        <Link href={editorPath}>
          <Button leftSection={<IconPlus />}>Add Question</Button>
        </Link>
      </Group>

      <Group justify="space-between" align="flex-start" py={16}>
        <Stack gap={4}>
          <Text fw="bold" fz="lg">
            {section.title}
          </Text>
          <Text c="dimmed" size="sm">
            {section.description}
          </Text>
        </Stack>
        <Group gap={10}>
          <Badge size="lg" variant="light">
            {pluralize(questions.length, "Question")}
          </Badge>
          <ActionIcon variant="transparent" onClick={() => open()}>
            <IconPencil size={20} />
          </ActionIcon>
        </Group>
      </Group>

      <Box>
        <CustomTable<TQuestion>
          rows={questions}
          isLoading={isQuestionsLoading}
          onTableRowClick={(v) => router.push(`${editorPath}/${v.id}`)}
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
              element: (v) => <QuestionTypeBadge type={v.type} />,
              columnClass: "min-w-[80px]! max-w-[120px]!",
            },
            {
              id: "action",
              header: "Actions",
              headerClass: "text-right!",
              element: (v) => {
                return (
                  <Group justify="end">
                    <ActionIcon
                      variant="transparent"
                      color="red"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDeleteDialog(v.id);
                      }}
                    >
                      <IconTrash />
                    </ActionIcon>
                  </Group>
                );
              },
            },
          ]}
        />
      </Box>

      {opened && <EditSectionDrawer section={section} />}

      <DeleteDialog
        opened={isDeleteDialogOpened}
        onClose={closeDeleteDialog}
        handleConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </Stack>
  );
};

export default SectionDetailPage;
