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
}

const MatchingAnswer: React.FC<Props> = ({ question, answer, setAnswer }) => {
  const { rows, letters, picks, onPick } = useContainer({
    question,
    answer,
    setAnswer,
  });
  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((row, i) => (
        <div
          key={row.value}
          className="flex flex-col gap-3 rounded-2xl border border-gray-200 px-4 py-3.5 sm:flex-row sm:items-center"
        >
          <div className="flex flex-1 items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-500">
              {i + 1}
            </span>
            <Text
              component="div"
              className="flex-1! self-center! leading-snug! [&_p]:m-0!"
              dangerouslySetInnerHTML={{
                __html: decodeEscapedHtml(row.label),
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2 sm:shrink-0">
            {letters.map((letter) => {
              const selected = picks[i] === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => onPick(i, letter)}
                  aria-pressed={selected}
                  aria-label={`Question ${i + 1}: ${letter}`}
                  className={`h-9 w-9 cursor-pointer rounded-lg border text-sm font-bold transition-all duration-150 active:scale-95 ${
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
