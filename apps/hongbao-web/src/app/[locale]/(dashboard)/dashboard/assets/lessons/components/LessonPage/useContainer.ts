import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCourse from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCourses";
import { TLessonListRes } from "@/app/[locale]/(dashboard)/dashboard/assets/lessons/types/lessons.type";

type TLessonFilter = { courseId: string | null };

const EMPTY_FILTER: TLessonFilter = { courseId: null };

const useContainer = () => {
  const filterForm = useForm<TLessonFilter>({
    mode: "onChange",
    defaultValues: EMPTY_FILTER,
  });
  const courseId = filterForm.watch("courseId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [courseId]);

  const { open, opened } = useEditDrawer();
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TLessonListRes },
    TLessonListRes
  >({
    url: `dashboard/lesson`,
    key: "lesson",
    params: {
      page: params.page,
      limit: params.limit,
      ...(courseId && { courseId }),
    },
    select: (res) => res?.data,
    // keep the current rows on screen while the next page loads
    placeholderData: (prev) => prev,
  });
  const { courseDropdownData, isLoading: courseDropdownDataLoading } =
    useCourse();

  return {
    open,
    opened,
    lessonRes: data?.items || [],
    totalPages: data?.totalPage || 1,
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    params,
    setParams,
    hasFilters: !!courseId,
    clearFilters: () => filterForm.reset(EMPTY_FILTER),
  };
};

export default useContainer;
