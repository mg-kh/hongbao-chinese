import useCourseDetail from "@/hooks/global-data-fetching/useCourseDetail";
import { useMemo } from "react";

const useContainer = () => {
  const { courseDetail, isFetching } = useCourseDetail();

  /** Lesson + sub-lesson quizzes plus the course-level final assessment. */
  const totalQuizCount = useMemo(() => {
    const lessonQuizzes =
      courseDetail?.lessons?.reduce(
        (sum, lesson) =>
          sum +
          (lesson?.quizzes?.length || 0) +
          (lesson?.subLessons?.reduce(
            (subSum, sl) => subSum + (sl?.quizzes?.length || 0),
            0,
          ) || 0),
        0,
      ) || 0;
    return lessonQuizzes + (courseDetail?.quizzes?.length || 0);
  }, [courseDetail]);

  return {
    courseDetail,
    isFetching,
    totalQuizCount,
  };
};

export default useContainer;
