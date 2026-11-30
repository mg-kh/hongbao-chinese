import { TMultipleChoiceItem } from "@/utils/normalizeMultipleChoice";
import { TRearrangeWord } from "@/utils/normalizeRearrange";
export type TMultipleChoiceOption = {
  value: string;
  label: string;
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
    questions?: string[] | TRearrangeWord[] | TMatchingQuestion[]
      | TMultipleChoiceItem[];
  };
  createdAt: string;
  title: string;
  updatedAt: string;
  userId: string;
};
