import { TExamPart } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { Paper, Text } from "@mantine/core";
import { CheckIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  parts: TExamPart[];
  partIndex: number;
  isAnswered: (questionId: string) => boolean;
  /** Scrolls to a question in the current part. */
  onJump: (questionId: string) => void;
}

/** Every question number by part; only the current part is clickable. */
const QuestionMap: React.FC<Props> = ({
  parts,
  partIndex,
  isAnswered,
  onJump,
}) => {
  const t = useTranslations("MockTestPlay");

  return (
    <Paper
      withBorder
      bdrs={20}
      className="flex! flex-col! gap-4! border-gray-200! bg-surface! p-4! lg:sticky! lg:top-[196px]! lg:max-h-[calc(100vh-216px)]! lg:overflow-y-auto!"
    >
      <Text size="sm" fw={700} c="gray.8">
        {t("Exam.question_map")}
      </Text>

      {parts.map((part, pi) => {
        const isCurrent = pi === partIndex;
        const isDone = pi < partIndex;
        return (
          <div key={part.id} className="flex! flex-col! gap-2!">
            <Text
              size="xs"
              fw={600}
              c={isCurrent ? "gray.8" : "gray.5"}
              className="flex! items-center! gap-1.5!"
            >
              {isDone && <LockSimpleIcon size={12} weight="fill" />}
              {t("Intro.part", { number: pi + 1 })}
              {isDone && (
                <span className="font-normal!">· {t("Exam.locked")}</span>
              )}
            </Text>
            <div className="grid! grid-cols-6! gap-1.5!">
              {part.questions.map((q, qi) => {
                const number = part.startNumber + qi;
                const answered = isAnswered(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={!isCurrent}
                    onClick={() => onJump(q.id)}
                    aria-label={t("Exam.go_to_question", { number })}
                    className={`relative! flex! aspect-square! items-center! justify-center! rounded-lg! text-xs! font-bold! transition-all! duration-150! ${
                      !isCurrent
                        ? answered
                          ? "cursor-not-allowed! bg-gray-200! text-gray-500!"
                          : "cursor-not-allowed! bg-gray-50! text-gray-300!"
                        : answered
                          ? "cursor-pointer! bg-hongbao-red-600! text-white! hover:bg-hongbao-red-700!"
                          : "cursor-pointer! border! border-gray-200! bg-surface! text-gray-600! hover:border-hongbao-red-300! hover:text-hongbao-red-600! dark:hover:text-night-red!"
                    }`}
                  >
                    {number}
                    {answered && !isCurrent && (
                      <CheckIcon
                        size={8}
                        weight="bold"
                        className="absolute! right-0.5! top-0.5!"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="flex! flex-wrap! gap-x-3! gap-y-1! border-t! border-gray-100! pt-3! text-[11px]! text-gray-500!">
        <span className="flex! items-center! gap-1.5!">
          <span className="h-2.5! w-2.5! rounded-sm! bg-hongbao-red-600!" />
          {t("Exam.legend_answered")}
        </span>
        <span className="flex! items-center! gap-1.5!">
          <span className="h-2.5! w-2.5! rounded-sm! border! border-gray-300!" />
          {t("Exam.legend_unanswered")}
        </span>
      </div>
    </Paper>
  );
};

export default QuestionMap;
