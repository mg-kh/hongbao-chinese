import { QuestionType } from "@repo/shared";
import type React from "react";
import FillInTheBlankIllustration from "@/components/icons/FillInTheBlankIllustration";
import MatchingIllustration from "@/components/icons/MatchingIllustration";
import MultipleChoiceIllustration from "@/components/icons/MultipleChoiceIllustration";
import RearrangeIllustration from "@/components/icons/RearrangeIllustration";
import TrueFalseIllustration from "@/components/icons/TrueFalseIllustration";

/**
 * One illustration per question type, plus the tinted tile it sits on
 * (`text-*` sets the illustration's accent via currentColor).
 */
export const QUESTION_TYPE_ILLUSTRATIONS: Record<
  QuestionType,
  {
    illustration: (props: React.SVGProps<SVGSVGElement>) => React.ReactElement;
    tile: string;
  }
> = {
  [QuestionType.MULTIPLE_CHOICES]: {
    illustration: MultipleChoiceIllustration,
    tile: "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!",
  },
  [QuestionType.TRUE_OR_FALSE]: {
    illustration: TrueFalseIllustration,
    tile: "bg-hongbao-gold-50! text-hongbao-gold-700!",
  },
  [QuestionType.REARRANGE]: {
    illustration: RearrangeIllustration,
    tile: "bg-hongbao-orange-50! text-hongbao-orange-600!",
  },
  [QuestionType.MATCHING]: {
    illustration: MatchingIllustration,
    tile: "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!",
  },
  [QuestionType.FILL_IN_THE_BLANK]: {
    illustration: FillInTheBlankIllustration,
    tile: "bg-hongbao-gold-50! text-hongbao-gold-700!",
  },
};
