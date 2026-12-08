import React from "react";
import { FormProvider } from "react-hook-form";
import QuestionCard from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/QuestionCard";
import { TQuizQuestion } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import useContainer from "@/components/MiscellaneousComponents/QuestionOverviewButton/components/QuestionOverview/useContainer";

interface Props {
  question: TQuizQuestion;
  compact?: boolean;
}

/** The question as the learner sees it. Mounted only while the popover is
 * open, so any answer tried in it resets each time. */
const QuestionOverview: React.FC<Props> = ({ question, compact = false }) => {
  const { form, normalized } = useContainer(question);
  return (
    <FormProvider {...form}>
      <QuestionCard question={normalized} compact={compact} />
    </FormProvider>
  );
};

export default QuestionOverview;
