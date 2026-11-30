import {
  TAnswer,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import useContainer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/MultipleChoiceAnswer/useContainer";
import ChoiceOption from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/ChoiceOption/ChoiceOption";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import React from "react";

interface Props {
  question: TQuizQuestion;
  answer: TAnswer;
  setAnswer: (value: TAnswer) => void;
  /** Denser options in a two-column grid, for long exams. */
  compact?: boolean;
}

/** MULTIPLE_CHOICES: every question block with its own options; one pick
 * per block. */
const MultipleChoiceAnswer: React.FC<Props> = ({
  question,
  answer,
  setAnswer,
  compact = false,
}) => {
  const { items, picks, isMulti, onPick, hasContent, blockNumber, showNumber } =
    useContainer({
      question,
      answer,
      setAnswer,
    });

  const outerGap = compact
    ? isMulti
      ? "gap-5"
      : "gap-3"
    : isMulti
      ? "gap-7"
      : "gap-[18px]";

  return (
    <div className={`flex flex-col ${outerGap}`}>
      {items.map((item, block) => (
        <div
          key={item.value}
          data-sub-question={block}
          className={`flex flex-col ${compact ? "gap-2.5" : "gap-[18px]"}`}
        >
          {(showNumber(block) || hasContent(item.question)) && (
            <div className="flex items-start gap-3">
              {showNumber(block) && (
                <span
                  className={`mt-0.5 flex shrink-0 items-center justify-center rounded-lg bg-hongbao-red-50 text-xs font-bold text-hongbao-red-600 dark:text-night-red ${
                    compact ? "h-6 min-w-6 px-1" : "h-7 min-w-7 px-1.5"
                  }`}
                >
                  {blockNumber(block)}
                </span>
              )}
              {hasContent(item.question) && (
                <div
                  className="rte-content flex-1 text-gray-900!"
                  dangerouslySetInnerHTML={{
                    __html: decodeEscapedHtml(item.question),
                  }}
                />
              )}
            </div>
          )}

          <div
            className={
              compact
                ? "grid grid-cols-1 gap-2 sm:grid-cols-2"
                : "flex flex-col gap-2.5"
            }
          >
            {item.options.map((option, i) => (
              <ChoiceOption
                key={option.value}
                index={i}
                label={option.label}
                selected={picks[block] === option.value}
                onClick={() => onPick(block, option.value)}
                compact={compact}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MultipleChoiceAnswer;
