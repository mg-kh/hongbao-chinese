import useMyLibrary from "@/hooks/global-data-fetching/useMyLibrary";
import { useLocalStorage } from "@mantine/hooks";
import type { ProductType } from "@repo/shared";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

const TYPE_VALUES: ProductType[] = ["all", "course", "flashcard", "mock-test"];

/** `?type=course` etc. preselects a product type (used by the learn pages). */
const parseType = (value: string | null): ProductType =>
  TYPE_VALUES.includes(value as ProductType) ? (value as ProductType) : "all";

export type TPurchaseLayout = "grid" | "list";

const useContainer = () => {
  const searchParams = useSearchParams();
  const {
    items,
    isLoading,
    isFetching,
    total,
    page,
    setPage,
    totalPages,
    type,
    setType,
  } = useMyLibrary(parseType(searchParams.get("type")));
  const tType = useTranslations("Profile.MyPurchases.types");
  // remembered per browser so the chosen view sticks between visits
  const [layout, setLayout] = useLocalStorage<TPurchaseLayout>({
    key: "my-purchases-layout",
    defaultValue: "grid",
  });

  const typeFilters: { value: ProductType; label: string }[] = [
    { value: "all", label: tType("all") },
    { value: "course", label: tType("course") },
    { value: "flashcard", label: tType("flashcard") },
    { value: "mock-test", label: tType("mock_test") },
  ];

  return {
    isLoading,
    isFetching,
    total,
    items,
    page,
    setPage,
    totalPages,
    type,
    setType,
    typeFilters,
    layout,
    setLayout,
  };
};

export default useContainer;
