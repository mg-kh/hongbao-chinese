import { TLearnMockTestQuiz } from "@/hooks/global-data-fetching/useLearnMockTestDetail";
import { Link } from "@/i18n/navigation";
import { Paper, Text } from "@mantine/core";
import { CaretRightIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  quiz: TLearnMockTestQuiz;
  /** Zero-based position in the list; shown as the set number. */
  index: number;
  /** The answering playground for this set. */
  href: string;
}

const QuestionSetItem: React.FC<Props> = ({ quiz, index, href }) => {
  const t = useTranslations("Profile.MockTestDetail");

  return (
    <Paper
      component={Link}
      href={href}
      withBorder
      bdrs={16}
      className="group! block! border-gray-200! p-4! transition-all! duration-200! hover:border-hongbao-red-200! hover:shadow-sm! focus-visible:outline-2! focus-visible:outline-hongbao-red-400!"
    >
      <div className="flex! items-center! gap-4!">
        <div className="flex! h-10! w-10! shrink-0! items-center! justify-center! rounded-xl! bg-hongbao-red-50! text-sm! font-bold! text-hongbao-red-600! dark:text-night-red!">
          {index + 1}
        </div>
        <div className="flex! min-w-0! flex-1! flex-col! gap-0.5!">
          <Text fw={600} c="gray.8" lineClamp={2}>
            {quiz.title}
          </Text>
          {quiz.description && (
            <Text size="xs" c="gray.6" lineClamp={2}>
              {quiz.description}
            </Text>
          )}
        </div>
        <Text size="xs" fw={600} c="gray.6" className="shrink-0!">
          {t("question_count", { count: quiz.questionCount })}
        </Text>
        <CaretRightIcon
          size={16}
          className="shrink-0! text-gray-400! transition-transform! duration-200! group-hover:translate-x-0.5! group-hover:text-hongbao-red-500!"
        />
      </div>
    </Paper>
  );
};

export default QuestionSetItem;
