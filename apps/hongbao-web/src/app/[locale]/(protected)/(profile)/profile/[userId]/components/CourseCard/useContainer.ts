import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import type { LibraryItem } from "@repo/shared";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

const TYPE_LABEL = {
  course: "types.course",
  "mock-test": "types.mock_test",
  flashcard: "types.flashcard",
} as const;

const useContainer = (data: LibraryItem) => {
  const { userId } = useParams();
  const t = useTranslations("Profile.CourseCard");
  const colors = PRODUCT_TYPE_COLORS[data.type];

  const href = {
    course: `/profile/${userId}/learn/${data.id}`,
    "mock-test": `/profile/${userId}/mock-tests/${data.id}`,
    flashcard: `/profile/${userId}/flashcards/${data.id}`,
  }[data.type];

  return {
    type: {
      label: t(TYPE_LABEL[data.type]),
      color: colors.mantine,
      tile: colors.tile,
    },
    status: !data.hasAccess
      ? { label: t("status.locked"), color: "gray" }
      : data.isFree
        ? { label: t("status.free"), color: "blue" }
        : { label: t("status.open"), color: "green" },
    href,
  };
};

export default useContainer;
