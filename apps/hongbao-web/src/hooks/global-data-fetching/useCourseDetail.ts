import type { ProductPromotion } from "@repo/shared";
import { useParams } from "next/navigation";
import useApiQuery from "@/hooks/fetching/useApiQuery";

export type TCourseDetail = {
  id: string;
  title: string;
  description: string;
  /** Only returned by the learn endpoint (enrolled users). */
  descriptionDetail?: string | null;
  /** Only returned by the learn endpoint (enrolled users). */
  announcement?: string | null;
  imageUrl: string | null;
  includedAssets: string[];
  level: string;
  isFree: boolean;
  price: number;
  perTime: number;
  discount: number;
  /** Live promotion; `price` stays the list price. */
  promotion?: ProductPromotion | null;
  lessons: TCourseLesson[];
  quizzes: TQuiz[];
  videos: TCourseVideos[];
  videoCount: number;
  lessonCount: number;
  /** Only returned by the learn endpoint (enrolled users). */
  resources?: TCourseResource[];
};

export type TCourseResource = {
  id: string;
  title: string;
  fileUrl: string;
  fileName: string | null;
};

export type TCourseVideos = {
  id: string;
  title: string;
  description: string;
  duration: number;
  url: string;
  /** Not returned by the API yet - drives the "finished" state in CourseNavigator. */
  isCompleted?: boolean;
};

export type TCourseLesson = {
  id: string;
  title: string;
  description: string;
  subLessons: TCourseSubLesson[];
  quizzes: TQuiz[];
};

export type TCourseSubLesson = {
  title: string;
  description: string;
  videos: TVideos[];
  quizzes: TQuiz[];
};

export type TVideos = {
  id: string;
  title: string;
  description: string;
  url: string;
  /** Not returned by the API yet - drives the "finished" state in CourseNavigator. */
  isCompleted?: boolean;
};

export type TQuiz = {
  id: string;
  title: string;
  /** Not returned by the API yet - drives the "finished" state in CourseNavigator. */
  isCompleted?: boolean;
};

const useCourseDetail = () => {
  const { courseId } = useParams();
  const {
    data: courseDetail,
    isFetching,
    isLoading,
  } = useApiQuery<{ data: TCourseDetail }, TCourseDetail>({
    url: `course-detail/${courseId}`,
    enabled: !!courseId,
    select: (data) => data?.data,
    key: ["course-detail", courseId],
  });

  return {
    courseDetail,
    isFetching,
    isLoading,
  };
};

export default useCourseDetail;
