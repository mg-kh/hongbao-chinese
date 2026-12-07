import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCourse from "../../../../hooks/data-fetching/useCourses";
import useLessons from "../../../../hooks/data-fetching/useLessons";
import { TSubLessonListRes } from "../../types/sub-lesson.type";

const useContainer = () => {
  const filterForm = useForm({
    mode: "onChange",
  });
  const courseId = filterForm.watch("courseId");
  const lessonId = filterForm.watch("lessonId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [courseId, lessonId]);

  const { open, opened } = useEditDrawer();
  const { data, isLoading } = useApiQuery<
    { data: TSubLessonListRes },
    TSubLessonListRes
  >({
    url: `dashboard/sub-lesson`,
    key: "sub-lesson",
    params: {
      page: params.page,
      limit: params.limit,
      ...(courseId && { courseId }),
      ...(lessonId && { lessonId }),
    },
    select: (res) => res?.data,
    // keep the current rows on screen while the next page loads
    placeholderData: (prev) => prev,
  });
  const { courseDropdownData, isLoading: courseDropdownDataLoading } =
    useCourse();
  const { lessonDropdownData, isLoading: lessonDropdownDataLoading } =
    useLessons({
      courseId,
    });

  return {
    open,
    opened,
    subLessonRes: data?.items || [],
    totalPages: data?.totalPage || 1,
    isLoading,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    lessonDropdownData,
    lessonDropdownDataLoading,
    params,
    setParams,
    hasFilters: !!courseId || !!lessonId,
  };
};

export default useContainer;
