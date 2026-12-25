import {
  TCourseLesson,
  TQuiz,
} from "@/hooks/global-data-fetching/useCourseDetail";
import { useCallback, useMemo, useState } from "react";

export const FINAL_ASSESSMENT_VALUE = "final-assessment";

const useContainer = (lessons: TCourseLesson[], quizzes: TQuiz[]) => {
  const allValues = useMemo(
    () => [
      ...lessons.map((l) => l.id),
      ...(quizzes.length > 0 ? [FINAL_ASSESSMENT_VALUE] : []),
    ],
    [lessons, quizzes],
  );

  // First module open by default so the curriculum doesn't look empty.
  const [openItems, setOpenItems] = useState<string[]>(() =>
    allValues.slice(0, 1),
  );

  const isAllOpen =
    allValues.length > 0 && allValues.every((v) => openItems.includes(v));

  const toggleAll = useCallback(() => {
    setOpenItems(isAllOpen ? [] : allValues);
  }, [allValues, isAllOpen]);

  const getLessonItemCount = useCallback(
    (lesson: TCourseLesson) =>
      (lesson?.subLessons?.reduce(
        (sum, sl) =>
          sum + (sl?.videos?.length || 0) + (sl?.quizzes?.length || 0),
        0,
      ) || 0) + (lesson?.quizzes?.length || 0),
    [],
  );

  return {
    openItems,
    setOpenItems,
    isAllOpen,
    toggleAll,
    getLessonItemCount,
  };
};

export default useContainer;
