import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { QuizAnswersFormField } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/quiz-answers-schema";
import { TQuizQuestion } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import { normalizeQuestion } from "@/utils/quizGrading";

/** A throwaway answers form so the learner card can be tried out without
 * touching any real state. */
const useContainer = (question: TQuizQuestion) => {
  const form = useForm<QuizAnswersFormField>({
    defaultValues: { answers: {} },
  });
  const normalized = useMemo(() => normalizeQuestion(question), [question]);

  return { form, normalized };
};
export default useContainer;
