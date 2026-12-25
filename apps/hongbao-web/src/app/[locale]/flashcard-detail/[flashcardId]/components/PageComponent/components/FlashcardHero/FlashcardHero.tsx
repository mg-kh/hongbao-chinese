import DetailHero from "@/components/DetailHero/DetailHero";
import { FlashcardTypeIcon } from "@/components/icons/productTypeIcons";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  title?: string;
  cardCount: number;
}

const FlashcardHero: React.FC<Props> = ({ title, cardCount }) => {
  const t = useTranslations("FlashcardDetail.PageComponent");

  const stats = [
    {
      key: "cards",
      icon: <FlashcardTypeIcon size={16} weight="fill" />,
      label: t("cards_count", { count: cardCount }),
    },
  ];

  return <DetailHero title={title} stats={stats} />;
};

export default FlashcardHero;
