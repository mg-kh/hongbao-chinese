import DeleteDialog from "@/components/Modals/DeleteDialog/DeleteDialog";
import {
  ActionIcon,
  Badge,
  Button,
  Flex,
  Group,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { CaretRightIcon, HeadphonesIcon } from "@phosphor-icons/react";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { isUndefined } from "lodash";
import Link from "next/link";
import { pluralize } from "@/utils/pluralize";
import SectionDialog from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/components/SectionDialog/SectionDialog";
import useContainer, {
  courseQuizDetailKey,
} from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/[quizzId]/questions/components/QuizSectionsPanel/useContainer";

/**
 * Sections (parts) of a course quiz, each with its own time limit and audio.
 * They only change how the quiz plays when it is a course's final
 * assessment, which runs in the exam playground like a mock test.
 */
const QuizSectionsPanel = () => {
  const {
    quizzId,
    sections,
    isLoading,
    openSectionDialog,
    sectionDialogOpened,
    openDeleteDialog,
    deleteDialogOpened,
    closeDeleteDialog,
    handleDeleteSection,
    isDeleting,
  } = useContainer();

  return (
    <>
      <Paper withBorder radius={15} p={15} mt={10}>
        <Stack gap={10}>
          <Group justify="space-between" align="center">
            <Text fw="bold">Sections</Text>
            <Button
              variant="subtle"
              leftSection={<IconPlus size={16} />}
              onClick={() => openSectionDialog(true)}
            >
              Create Section
            </Button>
          </Group>

          {!isLoading && sections.length === 0 && (
            <Text size="sm" c="dimmed">
              No sections yet
            </Text>
          )}

          {sections.map((s) => (
            <Paper
              key={s.id}
              component={Link}
              href={`/dashboard/assets/quizzes/${quizzId}/sections/${s.id}`}
              withBorder
              radius={10}
              p={12}
              className="hover:bg-gray-50"
            >
              <Flex justify="space-between" align="center">
                <Text fw={500}>{s.title}</Text>
                <Group gap={8}>
                  {s.audioUrl && (
                    <Badge
                      variant="light"
                      color="yellow"
                      leftSection={<HeadphonesIcon size={12} />}
                    >
                      Audio
                    </Badge>
                  )}
                  <Badge variant="light">
                    {pluralize(s.questionCount ?? 0, "Question")}
                  </Badge>
                  <Badge variant="light" color="gray">
                    {s.timeLimit ? `${s.timeLimit} min` : "No time limit"}
                  </Badge>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openDeleteDialog(s.id);
                    }}
                  >
                    <IconTrash size={18} />
                  </ActionIcon>
                  <CaretRightIcon />
                </Group>
              </Flex>
            </Paper>
          ))}
        </Stack>
      </Paper>

      {!isUndefined(sectionDialogOpened) && (
        <SectionDialog
          quizId={quizzId}
          invalidateKeys={[courseQuizDetailKey(quizzId)]}
        />
      )}
      {!isUndefined(deleteDialogOpened) && (
        <DeleteDialog
          opened={deleteDialogOpened}
          onClose={closeDeleteDialog}
          handleConfirm={handleDeleteSection}
          isLoading={isDeleting}
        />
      )}
    </>
  );
};

export default QuizSectionsPanel;
