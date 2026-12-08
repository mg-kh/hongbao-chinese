import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCourse from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCourses";
import useLessons from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useLessons";
import useSubLessons from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useSubLessons";
import { TVideoListRes } from "@/app/[locale]/(dashboard)/dashboard/assets/videos/types/videos.type";

type TVideoFilter = {
  courseId: string | null;
  lessonId: string | null;
  subLessonId: string | null;
};

const EMPTY_FILTER: TVideoFilter = {
  courseId: null,
  lessonId: null,
  subLessonId: null,
};

const useContainer = () => {
  const filterForm = useForm<TVideoFilter>({ defaultValues: EMPTY_FILTER });
  const courseId = filterForm.watch("courseId");
  const lessonId = filterForm.watch("lessonId");
  const subLessonId = filterForm.watch("subLessonId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });

  // The filters are a hierarchy: a lesson belongs to one course and a sub
  // lesson to one lesson. Changing a parent clears its children so the
  // combination can never point at nothing.
  useEffect(() => {
    const sub = filterForm.watch((_, { name }) => {
      if (name === "courseId") {
        filterForm.setValue("lessonId", null);
        filterForm.setValue("subLessonId", null);
      }
      if (name === "lessonId") {
        filterForm.setValue("subLessonId", null);
      }
    });
    return () => sub.unsubscribe();
  }, [filterForm]);

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [courseId, lessonId, subLessonId]);

  const { open, opened } = useEditDrawer();
  const { courseDropdownData, isLoading: courseDropdownDataLoading } =
    useCourse();
  // Only load children once their parent is picked.
  const { lessonDropdownData, isFetching: lessonDropdownDataLoading } =
    useLessons({ courseId: courseId ?? "", enabled: !!courseId });
  const { subLessonDropdownData, isFetching: subLessonDropdownDataLoading } =
    useSubLessons({
      courseId: courseId ?? "",
      lessonId: lessonId ?? "",
      enabled: !!lessonId,
    });

  const { data, isLoading, isFetching } = useApiQuery<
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

  const hasFilters = !!courseId || !!lessonId || !!subLessonId;

  return {
    open,
    opened,
    videos: data?.items || [],
    totalPages: data?.totalPage || 1,
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    filterForm,
    courseId,
    lessonId,
    courseDropdownData,
    courseDropdownDataLoading,
    lessonDropdownData: courseId ? lessonDropdownData : [],
    lessonDropdownDataLoading,
    subLessonDropdownData: lessonId ? subLessonDropdownData : [],
    subLessonDropdownDataLoading,
    params,
    setParams,
    hasFilters,
    clearFilters: () => filterForm.reset(EMPTY_FILTER),
  };
};

export default useContainer;
