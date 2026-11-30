import {
  TGradedQuestion,
  TQuizQuestion,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";

/** A section as `learn/mock-test-detail/:id/quiz/:quizId` returns it. */
export type TMockTestQuizSection = {
  id: string;
  title: string;
  description: string | null;
  /** Minutes; null means untimed. */
  timeLimit: number | null;
  /** Listening audio (MP3). */
  audioUrl: string | null;
  order: number;
  questions: TQuizQuestion[];
};

/** Response of `learn/mock-test-detail/:id/quiz/:quizId`. */
export type TMockTestQuiz = {
  id: string;
  title: string;
  description: string | null;
  mockTest: { id: string; title: string };
  sections: TMockTestQuizSection[];
  /** Questions not filed under any section. */
  questions: TQuizQuestion[];
};

/** One part of the exam as the playground walks through it. */
export type TExamPart = {
  id: string;
  /** Null for the catch-all part of unsectioned questions. */
  title: string | null;
  description: string | null;
  timeLimit: number | null;
  audioUrl: string | null;
  questions: TQuizQuestion[];
  /** 1-based number of this part's first question across the whole exam. */
  startNumber: number;
  /** 1-based number of this part's first sub question (matching row /
   * multiple-choice block) across the whole exam, for the question map. */
  subStartNumber: number;
};

export type TExamStatus = "intro" | "playing" | "submitted";

export type TExamConfirm = "next" | "submit" | "exit" | null;

export type TPartResult = {
  part: TExamPart;
  graded: TGradedQuestion[];
  /** Correct sub questions (matching rows / multiple-choice blocks). */
  score: number;
  /** All sub questions in the part. */
  total: number;
};
