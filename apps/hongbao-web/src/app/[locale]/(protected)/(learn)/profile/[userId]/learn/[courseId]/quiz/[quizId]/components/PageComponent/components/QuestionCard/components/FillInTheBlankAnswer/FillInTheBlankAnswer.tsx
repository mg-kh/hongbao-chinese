import { TAnswer } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import { TextInput } from "@mantine/core";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  answer: TAnswer;
  setAnswer: (value: TAnswer) => void;
  compact?: boolean;
}

/** Fill in the blank: the learner types the missing word(s). */
const FillInTheBlankAnswer: React.FC<Props> = ({
  answer,
  setAnswer,
  compact = false,
}) => {
  const t = useTranslations("Learn.QuestionCard");
  return (
    <TextInput
      size={compact ? "sm" : "md"}
      radius={compact ? "md" : "lg"}
      value={typeof answer === "string" ? answer : ""}
      onChange={(e) => setAnswer(e.currentTarget.value)}
      placeholder={t("fill_in_the_blank_placeholder")}
      aria-label={t("fill_in_the_blank_placeholder")}
      autoComplete="off"
      spellCheck={false}
    />
  );
};

export default FillInTheBlankAnswer;
