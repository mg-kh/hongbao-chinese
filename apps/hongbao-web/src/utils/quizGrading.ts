import {
  QuestionType,
  TAnswer,
  TGradedQuestion,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import { htmlToPlainText } from "@/utils/questionPreview";
import {
  answerLabelOf,
  gradeAnswer,
  isAnswerGiven,
  matchingRows,
  multipleChoiceItems,
} from "@repo/shared";

// Normalizing and grading live in @repo/shared so the API (which grades mock
// tests) and the web app (which still grades course quizzes) agree.
export {
  answerLabelOf,
  isAnswerGiven,
  matchingRowNumber,
  matchingRows,
  multipleChoiceItems,
  multipleChoicePicks,
  normalizeQuestion,
} from "@repo/shared";

/** The prompt to show for a question in a review list: its own question
 * text, a single-block multiple choice's question, or else its title.
 * An optional prompt that was typed then cleared is saved as empty markup
 * like "<p></p>", so it only counts when it has text or media. */
export const reviewPromptOf = (q: TQuizQuestion) => {
  if (q.data.question && htmlToPlainText(q.data.question)) {
    return q.data.question;
  }
  if (q.type === QuestionType.MULTIPLE_CHOICES) {
    const items = multipleChoiceItems(q);
    const only = items[0];
    if (items.length === 1 && only?.question) return only.question;
  }
  return q.title;
};

/** How many questions a learner answers in one item: a matching question's
 * rows, a multiple-choice question's blocks, or 1 for every other type. */
export const subQuestionCount = (q: TQuizQuestion) => {
  if (q.type === QuestionType.MATCHING) {
    return Math.max(1, matchingRows(q).length);
  }
  if (q.type === QuestionType.MULTIPLE_CHOICES) {
    return Math.max(1, multipleChoiceItems(q).length);
  }
  return 1;
};

/** Whether each sub question has been answered, in order: one entry per
 * matching row / multiple-choice block, or a single entry otherwise. */
export const subQuestionsAnswered = (
  q: TQuizQuestion,
  value: TAnswer,
): boolean[] => {
  if (q.type === QuestionType.MATCHING) {
    const letters = matchingRows(q).map((_, i) =>
      Array.isArray(value) ? !!value[i] : false,
    );
    return letters.length ? letters : [false];
  }
  if (q.type === QuestionType.MULTIPLE_CHOICES) {
    const picks = Array.isArray(value) ? value : value ? [value] : [];
    return multipleChoiceItems(q).map((_, i) => !!picks[i]);
  }
  return [isAnswerGiven(value)];
};

/** Total questions in a list of items, counting each sub question. */
export const countSubQuestions = (questions: TQuizQuestion[]) =>
  questions.reduce((n, q) => n + subQuestionCount(q), 0);

/** Grades one answer against the question's expected answer. Needs the full
 * question data - mock tests are graded by the API instead. */
export const gradeQuestion = (
  q: TQuizQuestion,
  given: TAnswer,
): TGradedQuestion => ({
  question: q,
  given,
  givenLabel: answerLabelOf(q, given),
  ...gradeAnswer(q, given),
});
