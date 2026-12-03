import { TMultipleChoiceItem } from "@/utils/normalizeMultipleChoice";
import { TRearrangeWord } from "@/utils/normalizeRearrange";
export type TMultipleChoiceOption = {
  value: string;
  label: string;
};

export type TSectionDetail = {
  id: string;
  quizId: string;
  title: string;
  description: string | null;
  timeLimit: number | null;
  audioUrl: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
};

/** One row of a MATCHING question, answered with a letter A–D. */
export type TMatchingQuestion = {
  value: string;
  label: string;
  /** Custom number shown instead of the row position (blank = position). */
  number?: string;
  answer: string;
};

export type TQuestion = {
  id: string;
  quizId: string;
  type: string;
  data: {
    answer: string;
    options: string[] | TMultipleChoiceOption[];
    question: string;
    answers?: string[];
    questions?:
      | string[]
      | TRearrangeWord[]
      | TMatchingQuestion[]
      | TMultipleChoiceItem[]
      | TMultipleChoiceItem[];
  };
  createdAt: string;
  title: string;
  updatedAt: string;
  userId: string;
};
