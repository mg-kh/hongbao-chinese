import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCourse from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCourses";
import useLessons from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useLessons";
import { TSubLessonListRes } from "@/app/[locale]/(dashboard)/dashboard/assets/sub-lessons/types/sub-lesson.type";

type TSubLessonFilter = {
  courseId: string | null;
  lessonId: string | null;
};

const EMPTY_FILTER: TSubLessonFilter = { courseId: null, lessonId: null };

const useContainer = () => {
  const filterForm = useForm<TSubLessonFilter>({
    mode: "onChange",
    defaultValues: EMPTY_FILTER,
  });
  const courseId = filterForm.watch("courseId");
  const lessonId = filterForm.watch("lessonId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });

  // A lesson belongs to one course, so changing the course clears the lesson
  // and the combination can never point at nothing.
  useEffect(() => {
    const sub = filterForm.watch((_, { name }) => {
      if (name === "courseId") filterForm.setValue("lessonId", null);
    });
    return () => sub.unsubscribe();
  }, [filterForm]);

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [courseId, lessonId]);

  const { open, opened } = useEditDrawer();
  const { data, isLoading, isFetching } = useApiQuery<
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
  // Only load lessons once a course is picked.
  const { lessonDropdownData, isFetching: lessonDropdownDataLoading } =
    useLessons({ courseId: courseId ?? "", enabled: !!courseId });

  return {
    open,
    opened,
    subLessonRes: data?.items || [],
    totalPages: data?.totalPage || 1,
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    courseId,
    lessonDropdownData: courseId ? lessonDropdownData : [],
    lessonDropdownDataLoading,
    params,
    setParams,
    hasFilters: !!courseId || !!lessonId,
    clearFilters: () => filterForm.reset(EMPTY_FILTER),
  };
};

export default useContainer;
