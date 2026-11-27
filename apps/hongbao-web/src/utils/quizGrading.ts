import {
  QuestionType,
  TAnswer,
  TGradedQuestion,
  TMatchingRow,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import {
  normalizeRearrange,
  rearrangeLabels,
} from "@/utils/normalizeRearrange";
import { normalizeTrueOrFalse } from "@/utils/normalizeTrueOrFalse";

/** `options`/`question` are rich text (e.g. "<p>Mouse</p>") while `answer` is
 * always plain text, so tags need stripping before comparing the two. */
const stripHtml = (value: string) => value.replace(/<[^>]+>/g, "").trim();

/** Re-arrange answers are word ids (like option values); resolves them to the
 * space-joined sentence. Comparing words rather than ids means two identical
 * words (e.g. two 的) placed in swapped slots still count as correct. */
const rearrangeSentence = (q: TQuizQuestion, ids: string[] = []) => {
  const { questions } = normalizeRearrange(q.data.questions, q.data.answers);
  return stripHtml(rearrangeLabels(questions, ids).join(" "));
};

/** The expected re-arrange answer's word ids (legacy word lists converted). */
const rearrangeAnswerIds = (q: TQuizQuestion) =>
  normalizeRearrange(q.data.questions, q.data.answers).answers;

/** MATCHING: the question's rows, in the order learners see them. */
export const matchingRows = (q: TQuizQuestion) =>
  (q.data.questions ?? []) as TMatchingRow[];

/** MATCHING: one letter per row, in row order (missing rows → ""). */
const matchingLetters = (q: TQuizQuestion, value: TAnswer) =>
  matchingRows(q).map((_, i) => (Array.isArray(value) ? (value[i] ?? "") : ""));

/** MATCHING display text: "1. B · 2. C · 3. -" (- for an unpicked row). */
const matchingLabel = (letters: string[]) =>
  letters.map((l, i) => `${i + 1}. ${l || "-"}`).join(" · ");

/** An answer flattened to one comparable string - option codes for
 * single-choice, the resolved sentence for re-arrange, the letters for
 * matching. For grading, not display. */
const toValue = (q: TQuizQuestion, value: TAnswer) => {
  if (q.type === QuestionType.MATCHING) {
    const letters = matchingLetters(q, value);
    // Every row needs a pick before the answer can be right.
    return letters.every(Boolean) ? letters.join(",") : "";
  }
  return Array.isArray(value)
    ? rearrangeSentence(q, value)
    : stripHtml(value ?? "");
};

/** Resolves an answer to display text: a single-choice option's label
 * (options carry nanoid values, not words), the sentence for re-arrange, or
 * the per-row letters for matching.
 * May contain rich text (e.g. ruby) - render it as HTML. */
export const answerLabelOf = (q: TQuizQuestion, value: TAnswer) => {
  if (q.type === QuestionType.MATCHING) {
    return isAnswerGiven(value) ? matchingLabel(matchingLetters(q, value)) : "";
  }
  if (Array.isArray(value)) return rearrangeSentence(q, value);
  const option = (q.data.options || []).find((o) => o.value === value);
  return option?.label ?? value ?? "";
};

/** The expected answer's raw value(s), for the correctness check. */
const correctValueOf = (q: TQuizQuestion) => {
  switch (q.type) {
    case QuestionType.REARRANGE:
      return rearrangeSentence(q, rearrangeAnswerIds(q));
    case QuestionType.MATCHING:
      return matchingRows(q)
        .map((r) => r.answer)
        .join(",");
    default:
      return stripHtml(q.data.answer ?? "");
  }
};

/** The expected answer as display text for the review screen. */
const correctLabelOf = (q: TQuizQuestion) => {
  switch (q.type) {
    case QuestionType.REARRANGE:
      return rearrangeSentence(q, rearrangeAnswerIds(q));
    case QuestionType.MATCHING:
      return matchingLabel(matchingRows(q).map((r) => r.answer));
    default:
      return answerLabelOf(q, q.data.answer);
  }
};

/** Whether the learner gave any answer (a pick, at least one word, or at
 * least one matching row). */
export const isAnswerGiven = (value: TAnswer) =>
  Array.isArray(value) ? value.some(Boolean) : !!value;

/** Converts a legacy true/false question (plain option strings, answer stored
 * as the option text) to id-based options so picking and grading use ids. */
export const normalizeQuestion = (q: TQuizQuestion): TQuizQuestion => {
  switch (q.type) {
    case QuestionType.TRUE_OR_FALSE:
      return {
        ...q,
        data: {
          ...q.data,
          ...normalizeTrueOrFalse(q.data.options, q.data.answer),
        },
      };
    case QuestionType.MATCHING: {
      // Matching stores bare letters; give them the same { label, value }
      // shape as other options so the card can render them alike.
      const letters = (q.data.options ?? []) as unknown as Array<
        string | { label: string; value: string }
      >;
      return {
        ...q,
        data: {
          ...q.data,
          options: letters.map((l) =>
            typeof l === "string" ? { label: l, value: l } : l,
          ),
        },
      };
    }
    default:
      return q;
  }
};

/** Grades one answer against the question's expected answer. */
export const gradeQuestion = (
  q: TQuizQuestion,
  given: TAnswer,
): TGradedQuestion => {
  const givenValue = toValue(q, given);
  return {
    question: q,
    given,
    correct: correctLabelOf(q),
    givenLabel: answerLabelOf(q, given),
    isAnswered: isAnswerGiven(given),
    isCorrect: !!givenValue && givenValue === correctValueOf(q),
  };
};
