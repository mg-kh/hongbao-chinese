import useCourse from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCourses";
import useFlashcards from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFlashcards";
import useMockTests from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useMockTests";
import { USER_DETAIL } from "@/constants/DashboardRoutes";
import { DEFAULT_PAGE_SIZE } from "@/constants/pagination";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useRouter } from "@/i18n/navigation";
import { useDebouncedValue } from "@mantine/hooks";
import { DashboardEnrollmentStatus, ProductType } from "@repo/shared";
import { useState } from "react";
import { TDashboardEnrollmentPage } from "@/app/[locale]/(dashboard)/dashboard/users/enrollments/types/enrollment.type";

const useContainer = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebouncedValue(search.trim(), 400);
  // Opens on active enrollments: the main use is "who has access to X".
  const [status, setStatus] = useState<string | null>(
    DashboardEnrollmentStatus.ACTIVE,
  );
  const [type, setType] = useState<string | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const { courseDropdownData } = useCourse();
  const { flashcardDropdownData } = useFlashcards();
  const { mockTestDropdownData } = useMockTests();

  const productOptions =
    type === ProductType.COURSE
      ? courseDropdownData
      : type === ProductType.FLASHCARD
        ? flashcardDropdownData
        : type === ProductType.MOCK_TEST
          ? mockTestDropdownData
          : [];

  // Empty values are dropped so they don't reach the API as `?search=`.
  const params = {
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(status && { status }),
    ...(type && { type }),
    ...(productId && { productId }),
    page,
    limit,
  };

  const { data, isLoading } = useApiQuery<
    { data: TDashboardEnrollmentPage },
    TDashboardEnrollmentPage
  >({
    url: "dashboard/users/enrollments",
    key: ["enrollments", params],
    params,
    select: (res) => res?.data,
    // Keep the current rows on screen while the next page loads.
    placeholderData: (prev) => prev,
  });

  // Any filter change can shrink the result set, so go back to page 1.
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: string | null) => {
    setStatus(value);
    setPage(1);
  };

  // A product belongs to one type, so switching type clears it.
  const handleTypeChange = (value: string | null) => {
    setType(value);
    setProductId(null);
    setPage(1);
  };

  const handleProductChange = (value: string | null) => {
    setProductId(value);
    setPage(1);
  };

  const handleLimitChange = (value: string | null) => {
    setLimit(value ?? DEFAULT_PAGE_SIZE);
    setPage(1);
  };

  const openUser = (userId: string) => router.push(USER_DETAIL(userId));

  return {
    enrollments: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    openUser,
    hasFilters: !!debouncedSearch || !!status || !!type || !!productId,
    search,
    handleSearchChange,
    status,
    handleStatusChange,
    type,
    handleTypeChange,
    productId,
    handleProductChange,
    productOptions,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages: Math.max(data?.totalPage ?? 1, 1),
  };
};

export default useContainer;
