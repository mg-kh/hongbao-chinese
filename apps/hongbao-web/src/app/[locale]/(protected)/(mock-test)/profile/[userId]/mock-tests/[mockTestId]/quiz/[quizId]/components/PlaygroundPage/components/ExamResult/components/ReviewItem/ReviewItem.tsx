import { TGradedQuestion } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import { reviewPromptOf } from "@/utils/quizGrading";
import { Paper, Text } from "@mantine/core";
import {
  CheckCircleIcon,
  LightbulbIcon,
  MinusCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  graded: TGradedQuestion;
  number: number;
}

/** One question on the review list: their answer, the right one, and why. */
const ReviewItem: React.FC<Props> = ({ graded: g, number }) => {
  const t = useTranslations("MockTestPlay.Result");
  const prompt = reviewPromptOf(g.question);

  return (
    <Paper
      withBorder
      bdrs={16}
      className={`bg-surface! p-3.5! sm:p-4.5! ${
        g.isCorrect
          ? "border-green-200!"
          : g.isAnswered
            ? "border-red-200!"
            : "border-gray-200!"
      }`}
    >
      <div className="flex! items-start! gap-3!">
        <div
          className={`flex! h-8! w-8! shrink-0! items-center! justify-center! rounded-lg! ${
            g.isCorrect
              ? "bg-green-50! text-green-600! dark:text-night-green!"
              : g.isAnswered
                ? "bg-red-50! text-red-600! dark:text-night-red!"
                : "bg-gray-100! text-gray-400!"
          }`}
        >
          {g.isCorrect ? (
            <CheckCircleIcon size={17} weight="fill" />
          ) : g.isAnswered ? (
            <XCircleIcon size={17} weight="fill" />
          ) : (
            <MinusCircleIcon size={17} weight="fill" />
          )}
        </div>

        <div className="flex! min-w-0! flex-1! flex-col! gap-2.5!">
          <div className="flex! flex-col! gap-0.5!">
            <Text
              size="10px"
              fw={700}
              c="gray.5"
              className="uppercase! tracking-[0.1em]!"
            >
              {t("question_number", { number })}
            </Text>
            <Text
              component="div"
              fw={700}
              size="sm"
              className="leading-snug! text-gray-900! [&_p]:m-0! whitespace-pre-wrap!"
              dangerouslySetInnerHTML={{ __html: decodeEscapedHtml(prompt) }}
            />
          </div>

          <div className="flex! flex-col! gap-1.5!">
            <div className="flex! items-start! gap-2!">
              <Text
                size="xs"
                c="gray.5"
                fw={600}
                className="w-[92px]! shrink-0!"
              >
                {t("your_answer")}
              </Text>
              {g.isAnswered ? (
                <Text
                  component="div"
                  size="xs"
                  fw={600}
                  c={g.isCorrect ? "green.7" : "red.7"}
                  className="flex-1! leading-snug! [&_p]:m-0! whitespace-pre-wrap!"
                  dangerouslySetInnerHTML={{
                    __html: decodeEscapedHtml(g.givenLabel),
                  }}
                />
              ) : (
                <Text size="xs" fw={600} c="gray.5" className="flex-1!">
                  {t("not_answered")}
                </Text>
              )}
            </div>
            {!g.isCorrect && (
              <div className="flex! items-start! gap-2!">
                <Text
                  size="xs"
                  c="gray.5"
                  fw={600}
                  className="w-[92px]! shrink-0!"
                >
                  {t("correct_answer")}
                </Text>
                <Text
                  component="div"
                  size="xs"
                  fw={700}
                  c="var(--hb-success-text)"
                  className="flex-1! leading-snug! [&_p]:m-0! whitespace-pre-wrap!"
                  dangerouslySetInnerHTML={{
                    __html: decodeEscapedHtml(g.correct),
                  }}
                />
              </div>
            )}
          </div>

          {g.question.explanation && (
            <div className="flex! items-start! gap-2! rounded-xl! bg-hongbao-cream-50/70! p-2.5!">
              <LightbulbIcon
                size={14}
                weight="fill"
                className="mt-0.5! shrink-0! text-hongbao-gold-600! dark:text-night-gold!"
              />
              <Text
                component="div"
                size="xs"
                c="gray.7"
                className="flex-1! leading-relaxed! [&_p]:m-0! whitespace-pre-wrap!"
                dangerouslySetInnerHTML={{
                  __html: decodeEscapedHtml(g.question.explanation),
                }}
              />
            </div>
          )}
        </div>
      </div>
    </Paper>
  );
};

export default ReviewItem;
