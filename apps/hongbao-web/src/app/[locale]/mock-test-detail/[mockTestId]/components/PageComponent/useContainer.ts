import useMockTestDetail from "@/hooks/global-data-fetching/useMockTestDetail";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

const useContainer = () => {
  const t = useTranslations("MockTestDetail.PageComponent");
  const { mockTestDetail, isFetching, isLoading } = useMockTestDetail();

  /** "What's included" checklist for the subscribe card. */
  const includedItems = useMemo(() => {
    if (!mockTestDetail) return [];
    const items = [t("papers_count", { count: mockTestDetail.quizzes.length })];
    if (mockTestDetail.questionCount > 0) {
      items.push(t("questions_count", { count: mockTestDetail.questionCount }));
    }
    return items;
  }, [mockTestDetail, t]);

  return {
    mockTestDetail,
    isFetching,
    isLoading,
    includedItems,
  };
};

export default useContainer;
