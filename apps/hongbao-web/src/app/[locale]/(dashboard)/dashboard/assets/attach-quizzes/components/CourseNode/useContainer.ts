import { useDisclosure } from "@mantine/hooks";
import { useSetAtom } from "jotai";
import useLessons from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useLessons";
import { TCourseRes } from "@/app/[locale]/(dashboard)/dashboard/assets/courses/types/courses.type";
import useQuizAttachment from "@/app/[locale]/(dashboard)/dashboard/assets/attach-quizzes/hooks/useQuizAttachment";
import { AttachTargetAtom } from "@/app/[locale]/(dashboard)/dashboard/assets/attach-quizzes/types/attach-quizzes.type";

const useContainer = (course: TCourseRes) => {
  const [expanded, { toggle }] = useDisclosure(false);
  const setAttachTarget = useSetAtom(AttachTargetAtom);
  const { detachQuiz, isDetaching } = useQuizAttachment("course");

  const { data: lessons, isFetching: isLoadingLessons } = useLessons({
    courseId: course.id,
    enabled: expanded,
  });

  const openAttachDialog = () =>
    setAttachTarget({ level: "course", id: course.id, title: course.title });

  const handleRemoveQuiz = (quizId: string) =>
    detachQuiz({ nodeId: course.id, quizId });

  return {
    expanded,
    toggle,
    lessons,
    isLoadingLessons,
    openAttachDialog,
    handleRemoveQuiz,
    isDetaching,
  };
};

export default useContainer;
