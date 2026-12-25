import useFlashcardDetail from "@/hooks/global-data-fetching/useFlashcardDetail";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

const useContainer = () => {
  const t = useTranslations("FlashcardDetail.PageComponent");
  const { flashcardDetail, isFetching, isLoading } = useFlashcardDetail();

  /** "What's included" checklist for the subscribe card. */
  const includedItems = useMemo(() => {
    if (!flashcardDetail) return [];
    return [
      t("cards_count", { count: flashcardDetail.cardCount }),
      t("included_strokes"),
      t("included_memo_space"),
      t("included_flash_map"),
    ];
  }, [flashcardDetail, t]);

  return {
    flashcardDetail,
    isFetching,
    isLoading,
    includedItems,
  };
};

export default useContainer;
