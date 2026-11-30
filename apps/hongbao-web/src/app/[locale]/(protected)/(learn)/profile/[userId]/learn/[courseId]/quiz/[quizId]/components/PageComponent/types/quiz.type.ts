import {
  QuestionType,
  TAnswer,
  TMatchingRow,
  TQuestionData,
  TSubGrade,
} from "@repo/shared";

export { QuestionType };

export type { TMatchingRow };

/** Mirrors the question shape the dashboard's question engine produces. */
export type TQuizQuestion = {
  id: string;
  quizId?: string;
  /** Instruction shown above the question, e.g. "Choose the correct answer". */
  title: string;
  explanation?: string | null;
  order?: number;
  type: QuestionType | string;
  data: TQuestionData;
  sectionId?: string | null;
};

/** The single-quiz endpoint's response shape (`learning-progress/quiz/:quizId`). */
export type TQuiz = {
  id: string;
  title: string;
  description?: string | null;
  questions: TQuizQuestion[];
};

export type { TAnswer };

export type TGradedQuestion = {
  question: TQuizQuestion;
  given: TAnswer;
  correct: string;
  givenLabel: string;
  isCorrect: boolean;
  isAnswered: boolean;
  /** Per sub question (matching row / multiple-choice block); one entry
   * for single-answer types. */
  subs: TSubGrade[];
};

/** Submit-ready payload, shaped from the form's `answers` map on submit. */
export type TQuizSubmission = {
  quizId: string;
  answers: Array<{
    questionId: string;
    answer: TAnswer;
    /** Human-readable text of the pick (option label / joined words), so the
     * payload is legible without re-resolving option codes downstream. */
    answerLabel: string;
  }>;
};
