import { QuizAnswersFormField } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/quiz-answers-schema";
import { TQuizQuestion } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { gradeAnswer, isAnswerGiven, TAnswer, TAnswerGrade } from "@repo/shared";
import type { CreateTypes } from "canvas-confetti";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

const useContainer = () => {
  /** Question to skip on "Next question", so it doesn't come straight back. */
  const [exclude, setExclude] = useState<string>();
  /** Bumped by "Next question" so each click fetches a fresh pick. */
  const [round, setRound] = useState(0);

  const { data: question, isLoading } = useApiQuery<
    { data: TQuizQuestion | null },
    TQuizQuestion | null
  >({
    // Comes with its answer, so it's graded right here - no check request.
    url: "daily-lesson/random",
    isPublic: true,
    key: ["public_daily_lesson", round],
    params: exclude ? { exclude } : undefined,
    select: (res) => res?.data ?? null,
    // A new random question on every page load - never reuse a cached pick.
    staleTime: 0,
    gcTime: 0,
  });

  const form = useForm<QuizAnswersFormField>({
    defaultValues: { answers: {} },
  });
  // Watch the whole map: before the question loads there's no id, and
  // watching `answers.` would return the map object itself, not an answer.
  const answers = useWatch({ control: form.control, name: "answers" });
  const answer: TAnswer = question ? answers?.[question.id] : undefined;

  // ---------- confetti on a correct answer ----------
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const confettiRef = useRef<CreateTypes | null>(null);

  // The canvas only mounts once a question is shown, so re-run on that.
  const hasQuestion = !!question;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isCurrent = true;
    // Loaded once a question is up, not with the page.
    import("canvas-confetti")
      .then(({ default: confetti }) => {
        if (!isCurrent) return;
        confettiRef.current = confetti.create(canvas, {
          resize: true,
          useWorker: true,
        });
      })
      .catch(() => undefined); // decoration only
    return () => {
      isCurrent = false;
      confettiRef.current?.reset();
      confettiRef.current = null;
    };
  }, [hasQuestion]);

  const celebrate = () =>
    confettiRef.current?.({ particleCount: 100, spread: 50, origin: { y: 1.2 } });

  /** Set once "Check answer" is pressed; null while answering. */
  const [result, setResult] = useState<TAnswerGrade | null>(null);

  const handleCheck = () => {
    if (!question || !isAnswerGiven(answer)) return;
    const grade = gradeAnswer(question, answer);
    setResult(grade);
    if (grade.isCorrect) celebrate();
  };

  /** Back to the same question, answer cleared. */
  const handleRetry = () => {
    form.reset({ answers: {} });
    setResult(null);
  };

  const handleNext = () => {
    setExclude(question?.id);
    setRound((r) => r + 1);
    handleRetry();
  };

  return {
    question,
    isLoading,
    form,
    canCheck: isAnswerGiven(answer),
    handleCheck,
    result,
    handleRetry,
    handleNext,
    canvasRef,
  };
};

export default useContainer;
