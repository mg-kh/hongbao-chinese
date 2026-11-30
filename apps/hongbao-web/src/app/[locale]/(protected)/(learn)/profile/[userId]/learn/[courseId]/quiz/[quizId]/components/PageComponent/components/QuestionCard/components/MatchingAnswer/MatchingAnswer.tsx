import {
  TAnswer,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import useContainer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/MatchingAnswer/useContainer";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import { Text } from "@mantine/core";
import React from "react";

interface Props {
  question: TQuizQuestion;
  answer: TAnswer;
  setAnswer: (value: TAnswer) => void;
  compact?: boolean;
}

const MatchingAnswer: React.FC<Props> = ({
  question,
  answer,
  setAnswer,
  compact = false,
}) => {
  const { rows, letters, picks, onPick, rowNumber } = useContainer({
    question,
    answer,
    setAnswer,
  });
  return (
    <div className={`flex flex-col ${compact ? "gap-2" : "gap-2.5"}`}>
      {rows.map((row, i) => (
        <div
          key={row.value}
          data-sub-question={i}
          className={`flex flex-col border border-gray-200 sm:flex-row sm:items-center ${
            compact
              ? "gap-2 rounded-xl px-3 py-2"
              : "gap-3 rounded-2xl px-4 py-3.5"
          }`}
        >
          <div
            className={`flex flex-1 items-start ${compact ? "gap-2.5" : "gap-3"}`}
          >
            <span
              className={`flex shrink-0 items-center justify-center rounded-lg bg-hongbao-red-50 text-xs font-bold text-hongbao-red-600 dark:text-night-red ${
                compact ? "h-6 min-w-6 px-1" : "h-7 min-w-7 px-1.5"
              }`}
            >
              {rowNumber(row, i)}
            </span>
            <Text
              component="div"
              size={compact ? "sm" : undefined}
              className="rte-content flex-1! self-center!"
              dangerouslySetInnerHTML={{
                __html: decodeEscapedHtml(row.label),
              }}
            />
          </div>
          <div
            className={`flex flex-wrap sm:shrink-0 ${compact ? "gap-1.5" : "gap-2"}`}
          >
            {letters.map((letter) => {
              const selected = picks[i] === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => onPick(i, letter)}
                  aria-pressed={selected}
                  aria-label={`Question ${rowNumber(row, i)}: ${letter}`}
                  className={`cursor-pointer border font-bold transition-all duration-150 active:scale-95 ${
                    compact
                      ? "h-7 w-7 rounded-md text-xs"
                      : "h-9 w-9 rounded-lg text-sm"
                  } ${
                    selected
                      ? "border-hongbao-red-600 bg-hongbao-red-600 text-white"
                      : "border-gray-200 bg-surface text-gray-600 hover:border-hongbao-red-300 hover:text-hongbao-red-600 dark:hover:text-night-red"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MatchingAnswer;
