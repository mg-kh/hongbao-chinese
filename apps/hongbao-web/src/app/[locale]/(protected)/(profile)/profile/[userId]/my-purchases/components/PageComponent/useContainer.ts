import useMyCourses, {
  TEnrollmentTypeFilter,
} from "@/hooks/global-data-fetching/useMyCourses";
import { useLocalStorage } from "@mantine/hooks";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

const TYPE_VALUES: TEnrollmentTypeFilter[] = [
  "all",
  "course",
  "flashcard",
  "mock-test",
];

/** `?type=course` etc. preselects a product type (used by the learn pages). */
const parseType = (value: string | null): TEnrollmentTypeFilter =>
  TYPE_VALUES.includes(value as TEnrollmentTypeFilter)
    ? (value as TEnrollmentTypeFilter)
    : "all";

/** Where the "buy" button sends the user for each product type. */
const shopHrefByType: Record<TEnrollmentTypeFilter, string> = {
  all: "/shop",
  course: "/shop?type=course",
  flashcard: "/shop?type=flashcard",
  "mock-test": "/shop?type=mock-test",
};

export type TPurchaseLayout = "grid" | "list";

const useContainer = () => {
  const searchParams = useSearchParams();
  const {
    coursesRes,
    isLoading,
    isFetching,
    stats,
    page,
    setPage,
    totalPages,
    type,
    setType,
  } = useMyCourses(parseType(searchParams.get("type")));
  const tType = useTranslations("Profile.MyPurchases.types");
  // remembered per browser so the chosen view sticks between visits
  const [layout, setLayout] = useLocalStorage<TPurchaseLayout>({
    key: "my-purchases-layout",
    defaultValue: "grid",
  });

  const typeFilters: { value: TEnrollmentTypeFilter; label: string }[] = [
    { value: "all", label: tType("all") },
    { value: "course", label: tType("course") },
    { value: "flashcard", label: tType("flashcard") },
    { value: "mock-test", label: tType("mock_test") },
  ];

  return {
    isLoading,
    isFetching,
    stats,
    page,
    setPage,
    totalPages,
    type,
    setType,
    typeFilters,
    shopHref: shopHrefByType[type],
    filteredCourses: coursesRes,
    layout,
    setLayout,
  };
};

export default useContainer;
