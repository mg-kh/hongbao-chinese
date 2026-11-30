import {
  TAnswer,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import { matchingRowNumber, matchingRows } from "@/utils/quizGrading";

interface Params {
  question: TQuizQuestion;
  answer: TAnswer;
  setAnswer: (value: TAnswer) => void;
}

const useContainer = ({ question, answer, setAnswer }: Params) => {
  const rows = matchingRows(question);
  const letters = (question.data.options ?? []).map((o) => o.value);
  /** One letter per row, in row order ("" = not picked yet). */
  const picks = rows.map((_, i) =>
    Array.isArray(answer) ? (answer[i] ?? "") : "",
  );

  /** One pick per row: tapping a letter replaces the row's pick, tapping the
   * picked letter again clears it. */
  const onPick = (row: number, letter: string) =>
    setAnswer(
      picks.map((current, i) =>
        i === row ? (current === letter ? "" : letter) : current,
      ),
    );

  return { rows, letters, picks, onPick, rowNumber: matchingRowNumber };
};

export default useContainer;
