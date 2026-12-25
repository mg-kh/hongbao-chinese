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

/** Response of `learn/mock-test-detail/:id/quiz/:quizId`, and of
 * `learning-progress/quiz/:id/play` (a course quiz played like a mock test). */
export type TMockTestQuiz = {
  id: string;
  title: string;
  description: string | null;
  /** Set for a mock test's question set. */
  mockTest?: { id: string; title: string };
  /** Set for a course's final assessment. */
  course?: { id: string; title: string } | null;
  sections: TMockTestQuizSection[];
  /** Questions not filed under any section. */
  questions: TQuizQuestion[];
};

export type TPlaygroundCrumb = { label: string; href: string };

/** What the playground plays and where it leads: a mock test's question set
 * or a course quiz (final assessment / lesson quiz). */
export type TPlaygroundConfig = {
  /** GET: the quiz with its sections, answers stripped. */
  quizUrl: string;
  /** POST: grades the answers. */
  submitUrl: string;
  queryKey: unknown[];
  /** The page the learner came from. */
  backHref: string;
  /** Breadcrumb links leading up to the quiz title. */
  breadcrumbs: (quiz: TMockTestQuiz) => TPlaygroundCrumb[];
  /** Small heading above the title on the cover. */
  eyebrow: (quiz: TMockTestQuiz) => string | undefined;
  /** Mock tests only: where the "no access" state sends the learner. Without
   * it a 403 shows the generic error. */
  accessHref?: string;
  labels: {
    back: string;
    notFoundTitle: string;
    notFoundDescription: string;
    errorTitle: string;
    noQuestionsDescription: string;
  };
  /** After a successful submit. */
  onSubmitted?: () => void;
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
