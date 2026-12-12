import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useDisclosureAtom from "@/hooks/useDisclosureAtom";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useParams } from "next/navigation";
import { SectionDialogAtom } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/[mockTestId]/quizzes/store/quizzes.store";
import { SectionDeleteDialogAtom } from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/store/quizzes.store";

export type TQuizSection = {
  id: string;
  title: string;
  timeLimit: number | null;
  audioUrl: string | null;
  questionCount: number;
};

type TQuizDetail = {
  id: string;
  title: string;
  sections: TQuizSection[];
};

export const courseQuizDetailKey = (quizId?: string) => [
  "course-quiz-detail",
  quizId,
];

const useContainer = () => {
  const { quizzId } = useParams<{ quizzId: string }>();
  const { open: openSectionDialog, opened: sectionDialogOpened } =
    useDisclosureAtom(SectionDialogAtom);
  const {
    open: openDeleteDialog,
    opened: deleteDialogOpened,
    close: closeDeleteDialog,
    currentValue: deletingSectionId,
  } = useDisclosureAtom(SectionDeleteDialogAtom);

  const { data: quiz, isLoading } = useApiQuery<
    { data: TQuizDetail },
    TQuizDetail
  >({
    url: `dashboard/quiz/${quizzId}`,
    enabled: !!quizzId,
    select: (data) => data?.data,
    key: courseQuizDetailKey(quizzId),
  });

  // Deleting a section keeps its questions: they stay in the quiz, unsectioned.
  const { mutate: deleteSection, isPending: isDeleting } = useMutationQuery({
    method: "delete",
    url: `dashboard/quiz-section/${deletingSectionId}`,
    invalidateKeys: [courseQuizDetailKey(quizzId), "questions"],
  });

  const handleDeleteSection = () => {
    deleteSection(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          closeDeleteDialog();
        },
        onError: (e: TErrorOptions) => {
          showErrorNoti(e.message);
        },
      },
    );
  };

  return {
    quizzId,
    sections: quiz?.sections ?? [],
    isLoading,
    openSectionDialog,
    sectionDialogOpened,
    openDeleteDialog,
    deleteDialogOpened,
    closeDeleteDialog,
    handleDeleteSection,
    isDeleting,
  };
};

export default useContainer;
