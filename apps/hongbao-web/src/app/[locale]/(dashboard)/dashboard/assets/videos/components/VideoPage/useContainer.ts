import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCourse from "../../../../hooks/data-fetching/useCourses";
import useLessons from "../../../../hooks/data-fetching/useLessons";
import useSubLessons from "../../../../hooks/data-fetching/useSubLessons";
import { TVideoListRes } from "../../types/videos.type";

const useContainer = () => {
  const filterForm = useForm({});
  const courseId = filterForm.watch("courseId");
  const lessonId = filterForm.watch("lessonId");
  const subLessonId = filterForm.watch("subLessonId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [courseId, lessonId, subLessonId]);

  const { open, opened } = useEditDrawer();
  const { courseDropdownData, isLoading: courseDropdownDataLoading } =
    useCourse();
  const { lessonDropdownData, isLoading: lessonDropdownDataLoading } =
    useLessons({
      courseId,
    });
  const { subLessonDropdownData, isLoading: subLessonDropdownDataLoading } =
    useSubLessons({
      courseId,
      lessonId,
    });
  const { data, isLoading } = useApiQuery<
    { data: TVideoListRes },
    TVideoListRes
  >({
    url: `dashboard/video`,
    // same key the edit drawer invalidates after create / update
    key: "video",
    params: {
      page: params.page,
      limit: params.limit,
      ...(courseId && { courseId }),
      ...(lessonId && { lessonId }),
      ...(subLessonId && { subLessonId }),
    },
    select: (res) => res?.data,
    // keep the current rows on screen while the next page loads
    placeholderData: (prev) => prev,
  });

  return {
    open,
    opened,
    videos: data?.items || [],
    totalPages: data?.totalPage || 1,
    isLoading,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    lessonDropdownData,
    lessonDropdownDataLoading,
    subLessonDropdownData,
    subLessonDropdownDataLoading,
    params,
    setParams,
    hasFilters: !!courseId || !!lessonId || !!subLessonId,
  };
};

export default useContainer;
