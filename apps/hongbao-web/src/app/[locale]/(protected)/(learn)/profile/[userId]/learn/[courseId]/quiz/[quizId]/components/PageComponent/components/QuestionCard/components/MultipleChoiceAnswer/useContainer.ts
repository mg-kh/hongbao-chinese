import {
  TAnswer,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import { htmlToPlainText } from "@/utils/questionPreview";
import { multipleChoiceItems, multipleChoicePicks } from "@/utils/quizGrading";

interface Params {
  question: TQuizQuestion;
  answer: TAnswer;
  setAnswer: (value: TAnswer) => void;
}

/** An optional rich-text prompt that was typed then cleared is saved as
 * empty markup like "<p></p>"; treat it as missing so it leaves no gap. */
const hasContent = (html?: string) =>
  !!html &&
  (!!htmlToPlainText(html) || /<(img|audio|video|iframe)\b/i.test(html));

const useContainer = ({ question, answer, setAnswer }: Params) => {
  const items = multipleChoiceItems(question);
  /** One option id per block, in block order ("" = not picked yet). */
  const picks = multipleChoicePicks(question, answer);
  const isMulti = items.length > 1;

  /** One pick per block: tapping an option replaces the block's pick. */
  const onPick = (block: number, value: string) =>
    setAnswer(picks.map((current, i) => (i === block ? value : current)));

  /** A block's custom number, or else its 1-based position. */
  const blockNumber = (block: number) =>
    items[block]?.number?.trim() || String(block + 1);
  /** Show the number badge for several blocks, or whenever one is set. */
  const showNumber = (block: number) =>
    isMulti || !!items[block]?.number?.trim();

  return { items, picks, isMulti, onPick, hasContent, blockNumber, showNumber };
};

export default useContainer;
