import DetailHero from "@/components/DetailHero/DetailHero";
import { ExamIcon, ListChecksIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  title?: string;
  paperCount: number;
  questionCount: number;
}

const MockTestHero: React.FC<Props> = ({
  title,
  paperCount,
  questionCount,
}) => {
  const t = useTranslations("MockTestDetail.PageComponent");

  const stats = [
    {
      key: "papers",
      icon: <ExamIcon size={16} weight="fill" />,
      label: t("papers_count", { count: paperCount }),
    },
    ...(questionCount > 0
      ? [
          {
            key: "questions",
            icon: <ListChecksIcon size={16} weight="bold" />,
            label: t("questions_count", { count: questionCount }),
          },
        ]
      : []),
  ];

  return <DetailHero title={title} stats={stats} />;
};

export default MockTestHero;
