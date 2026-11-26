import {
  QuestionType,
  TAnswer,
  TGradedQuestion,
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

/** An answer flattened to one comparable string - option codes for
 * single-choice, the resolved sentence for re-arrange. For grading, not display. */
const toValue = (q: TQuizQuestion, value: TAnswer) =>
  Array.isArray(value) ? rearrangeSentence(q, value) : stripHtml(value ?? "");

/** Resolves an answer to display text: a single-choice option's label
 * (options carry nanoid values, not words) or the sentence for re-arrange.
 * May contain rich text (e.g. ruby) - render it as HTML. */
export const answerLabelOf = (q: TQuizQuestion, value: TAnswer) => {
  if (Array.isArray(value)) return rearrangeSentence(q, value);
  const option = (q.data.options || []).find((o) => o.value === value);
  return option?.label ?? value ?? "";
};

/** The expected answer's raw value(s), for the correctness check. */
const correctValueOf = (q: TQuizQuestion) =>
  q.type === QuestionType.REARRANGE
    ? rearrangeSentence(q, rearrangeAnswerIds(q))
    : stripHtml(q.data.answer ?? "");

/** The expected answer as display text for the review screen. */
const correctLabelOf = (q: TQuizQuestion) =>
  q.type === QuestionType.REARRANGE
    ? rearrangeSentence(q, rearrangeAnswerIds(q))
    : answerLabelOf(q, q.data.answer);

/** Whether the learner gave any answer (a pick, or at least one word). */
export const isAnswerGiven = (value: TAnswer) =>
  Array.isArray(value) ? value.length > 0 : !!value;

/** Converts a legacy true/false question (plain option strings, answer stored
 * as the option text) to id-based options so picking and grading use ids. */
export const normalizeQuestion = (q: TQuizQuestion): TQuizQuestion =>
  q.type === QuestionType.TRUE_OR_FALSE
    ? {
        ...q,
        data: {
          ...q.data,
          ...normalizeTrueOrFalse(q.data.options, q.data.answer),
        },
      }
    : q;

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
