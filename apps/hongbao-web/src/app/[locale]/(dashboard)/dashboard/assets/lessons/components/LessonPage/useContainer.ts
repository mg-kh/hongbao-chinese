import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useCourse from "../../../../hooks/data-fetching/useCourses";
import { TLessonListRes } from "../../types/lessons.type";

const useContainer = () => {
  const filterForm = useForm({
    mode: "onChange",
  });
  const courseId = filterForm.watch("courseId");
  const [params, setParams] = useState({ limit: DEFAULT_PAGE_SIZE, page: 1 });

  // A new filter changes the result set, so start again from page 1.
  useEffect(() => {
    setParams((prev) => ({ ...prev, page: 1 }));
  }, [courseId]);

  const { open, opened } = useEditDrawer();
  const { data, isLoading } = useApiQuery<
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
    isLoading,
    filterForm,
    courseDropdownData,
    courseDropdownDataLoading,
    params,
    setParams,
    hasFilters: !!courseId,
  };
};

export default useContainer;
