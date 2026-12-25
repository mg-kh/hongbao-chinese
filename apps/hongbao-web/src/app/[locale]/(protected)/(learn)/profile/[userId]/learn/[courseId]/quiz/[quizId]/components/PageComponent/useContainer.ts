import { learningActivityKey } from "@/hooks/global-data-fetching/useLearningActivity";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { addCompletedToCache } from "@/hooks/global-data-fetching/useCompletedProgress";
import {
  completedQuizzesKey,
  useCompletedQuizzes,
} from "@/hooks/global-data-fetching/useCompletedQuizzes";
import useLearnCourseDetail from "@/hooks/global-data-fetching/useLearnCourseDetail";
import { flattenCourseItems } from "@/utils/flattenCourseItems";
import {
  answerLabelOf,
  gradeQuestion,
  isAnswerGiven,
  normalizeQuestion,
  subQuestionsAnswered,
} from "@/utils/quizGrading";
import { TMockTestQuiz } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { notifications } from "@mantine/notifications";
import { SubmitQuizAnswersRequest, TQuizSubmitResult } from "@repo/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import {
  BaseSyntheticEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { QuizAnswersFormField, QuizAnswersSchema } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/quiz-answers-schema";
import {
  QuestionType,
  TGradedQuestion,
  TQuiz,
  TQuizQuestion,
  TQuizSubmission,
} from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";

/** Performance bands drive the headline message on the results screen.
 * `key` maps to `Learn.Quiz.band.<key>.{title,body}` messages. */
const bandFor = (percent: number) => {
  if (percent === 100) return { key: "perfect", tone: "success" as const };
  if (percent >= 80) return { key: "great", tone: "success" as const };
  if (percent >= 50) return { key: "good", tone: "attention" as const };
  return { key: "retry", tone: "danger" as const };
};

/** Stable fallback so `answers` keeps referential identity across renders
 * before the form has any values yet. */
const EMPTY_ANSWERS: QuizAnswersFormField["answers"] = {};
const EMPTY_GRADED: TGradedQuestion[] = [];
const EMPTY_QUESTIONS: TQuizQuestion[] = [];

/** Quiz content rarely changes; keep it cached across navigations. */
const QUIZ_STALE_TIME = 5 * 60 * 1000;

/** Converts legacy true/false questions to id-based options. */
const selectQuestions = (data: { data: TQuiz }) =>
  data?.data?.questions?.map(normalizeQuestion);

/** A final assessment without sections, flattened into one list. Its
 * questions come without answers - the API grades. */
const selectFinalAssessmentQuestions = (data: { data: TMockTestQuiz }) => {
  const quiz = data?.data;
  if (!quiz) return EMPTY_QUESTIONS;
  return [
    ...quiz.sections.flatMap((s) => s.questions),
    ...quiz.questions,
  ].map(normalizeQuestion);
};

/** `learning-progress/quiz/:id/play` - shared with PlayableQuizPage, which
 * loads it first to pick the UI. */
export const playableQuizKey = (quizId: string) => ["learn-quiz-play", quizId];

/** A short, actionable tip per question on the review screen - returns the
 * `Learn.Quiz.suggestion.<key>` message key. */
const suggestionKeyFor = (g: TGradedQuestion) => {
  if (g.isCorrect) return "correct";
  if (!g.isAnswered) return "skipped";

  switch (g.question.type) {
    case QuestionType.REARRANGE:
      return "rearrange";
    case QuestionType.TRUE_OR_FALSE:
      return "true_or_false";
    case QuestionType.MATCHING:
      return "matching";
    case QuestionType.FILL_IN_THE_BLANK:
      return "fill_in_the_blank";
    default:
      return "default";
  }
};

/**
 * `finalAssessment`: the course's final assessment when it has no sections.
 * Same one-question-at-a-time UI, but loaded without answers and graded by
 * the API, which also marks it complete.
 */
const useContainer = ({ finalAssessment = false } = {}) => {
  const t = useTranslations("Learn.Quiz");
  const tp = useTranslations("MockTestPlay");
  const { quizId, courseId, userId } = useParams<{
    quizId: string;
    courseId: string;
    userId: string;
  }>();

  const { data: apiQuestions, isLoading } = useApiQuery<
    { data: TQuiz | TMockTestQuiz },
    TQuizQuestion[]
  >({
    url: finalAssessment
      ? `learning-progress/quiz/${quizId}/play`
      : `learning-progress/quiz/${quizId}`,
    ...(finalAssessment && { key: playableQuizKey(quizId) }),
    enabled: !!quizId,
    retry: false,
    select: (res) =>
      (finalAssessment
        ? selectFinalAssessmentQuestions(res as { data: TMockTestQuiz })
        : selectQuestions(res as { data: TQuiz })) ?? EMPTY_QUESTIONS,
    staleTime: QUIZ_STALE_TIME,
  });

  const questions = apiQuestions ?? EMPTY_QUESTIONS;

  const form = useForm<QuizAnswersFormField>({
    mode: "onChange",
    resolver: zodResolver(QuizAnswersSchema),
    defaultValues: { answers: {} },
  });
  const { control, reset, handleSubmit } = form;

  const answers = useWatch({ control, name: "answers" }) ?? EMPTY_ANSWERS;

  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submission, setSubmission] = useState<TQuizSubmission | null>(null);
  // Wall-clock reads aren't allowed during render, so the timer starts on
  // mount instead.
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // ---------- completion ----------
  const { isQuizCompleted } = useCompletedQuizzes();
  const isCompleted = isQuizCompleted(quizId);

  // The course detail carries no completion state, so only the completed
  // list changes - patched in place rather than refetched.
  const queryClient = useQueryClient();
  const { mutate: markQuizComplete, isPending: isMarkingComplete } =
    useMutationQuery({
      url: `learning-progress/quiz/${quizId}/complete`,
      onSuccess: () => {
        addCompletedToCache(queryClient, completedQuizzesKey(userId), quizId);
        // Marked stale; refetched next time the profile streak mounts.
        queryClient.invalidateQueries({
          queryKey: learningActivityKey(userId),
        });
      },
    });

  const handleMarkComplete = () => {
    if (isCompleted || isMarkingComplete) return;
    markQuizComplete({});
  };

  // ---------- server grading (final assessment) ----------
  const [result, setResult] = useState<TQuizSubmitResult | null>(null);
  const { mutateAsync: submitAnswers, isPending: isSubmitting } =
    useMutationQuery<{ data: TQuizSubmitResult }, SubmitQuizAnswersRequest>({
      url: `learning-progress/quiz/${quizId}/submit`,
    });

  /** Sends the answers for grading; false (learner stays on the quiz) when
   * it fails. */
  const gradeOnServer = async (values: QuizAnswersFormField) => {
    // JSON drops undefined anyway; keep only real answers.
    const payload: SubmitQuizAnswersRequest["answers"] = {};
    Object.entries(values.answers ?? {}).forEach(([id, value]) => {
      if (value !== undefined) payload[id] = value;
    });
    try {
      const res = await submitAnswers({ answers: payload });
      setResult(res.data);
    } catch {
      notifications.show({
        title: tp("Exam.submit_failed_title"),
        message: tp("Exam.submit_failed_body"),
        color: "hongbao-red",
      });
      return false;
    }
    // The API marked it complete; mirror that locally.
    addCompletedToCache(queryClient, completedQuizzesKey(userId), quizId);
    queryClient.invalidateQueries({ queryKey: learningActivityKey(userId) });
    return true;
  };

  // ---------- next item ----------
  const { courseDetail } = useLearnCourseDetail();
  const { nextItem, quizTitle } = useMemo(() => {
    const items = flattenCourseItems(courseDetail);
    const i = items.findIndex((it) => it.type === "quiz" && it.id === quizId);
    return {
      nextItem: i >= 0 ? items[i + 1] : undefined,
      quizTitle: i >= 0 ? items[i].title : undefined,
    };
  }, [courseDetail, quizId]);

  const nextHref = nextItem
    ? `/profile/${userId}/learn/${courseId}/${nextItem.type}/${nextItem.id}`
    : undefined;

  const total = questions.length;
  const current = questions[index];
  const currentAnswer = current ? answers[current.id] : undefined;

  const answeredCount = questions.filter((q) =>
    isAnswerGiven(answers[q.id]),
  ).length;

  const isAnswered = isAnswerGiven(currentAnswer);

  const goPrev = () => setIndex((i) => Math.max(0, i - 1));
  const goNext = () => setIndex((i) => Math.min(total - 1, i + 1));
  const goTo = (i: number) => setIndex(Math.min(Math.max(0, i), total - 1));

  /** Shapes the form's answers map into a submit-ready payload. */
  const buildSubmission = (values: QuizAnswersFormField): TQuizSubmission => ({
    quizId,
    answers: questions.map((q) => {
      const answer = values.answers[q.id];
      return {
        questionId: q.id,
        answer,
        answerLabel: answerLabelOf(q, answer),
      };
    }),
  });

  const onValid = async (values: QuizAnswersFormField) => {
    // Timed at the click, not after the grading round trip.
    const started = startedAt.current ?? Date.now();
    const took = Math.round((Date.now() - started) / 1000);
    if (finalAssessment && !(await gradeOnServer(values))) return;
    setElapsed(took);
    setSubmission(buildSubmission(values));
    setSubmitted(true);
    // submitting a quiz counts as finishing it - no-op if already completed
    if (!finalAssessment) handleMarkComplete();
  };

  const submit = (e?: BaseSyntheticEvent) => handleSubmit(onValid)(e);

  const retake = () => {
    reset({ answers: {} });
    setIndex(0);
    setSubmitted(false);
    setSubmission(null);
    setResult(null);
    startedAt.current = Date.now();
    setElapsed(0);
  };

  // Only needed on the results screen - skip grading on every answer change
  // while the quiz is still being taken.
  const graded = useMemo<TGradedQuestion[]>(() => {
    if (!submitted) return EMPTY_GRADED;
    if (!finalAssessment) {
      return questions.map((q) => gradeQuestion(q, answers[q.id]));
    }
    // Graded by the API: the questions we hold carry no answers.
    const byId = new Map(result?.results.map((r) => [r.questionId, r]));
    return questions.map((q) => {
      const given = answers[q.id];
      const r = byId.get(q.id);
      return {
        question: { ...q, explanation: r?.explanation ?? null },
        given,
        givenLabel: answerLabelOf(q, given),
        correct: r?.correct ?? "",
        isAnswered: r?.isAnswered ?? isAnswerGiven(given),
        isCorrect: r?.isCorrect ?? false,
        // Ungraded (shouldn't happen): every sub question counts as wrong.
        subs:
          r?.subs ??
          subQuestionsAnswered(q, given).map((answered) => ({
            isAnswered: answered,
            isCorrect: false,
          })),
      };
    });
  }, [submitted, finalAssessment, questions, answers, result]);

  const score = graded.filter((g) => g.isCorrect).length;
  const percent = total ? Math.round((score / total) * 100) : 0;

  const { key: bandKey, tone } = bandFor(percent);
  const band = {
    title: t(`band.${bandKey}.title`),
    body: t(`band.${bandKey}.body`),
    tone,
  };
  const suggestionFor = (g: TGradedQuestion) =>
    t(`suggestion.${suggestionKeyFor(g)}`);

  return {
    form,
    isLoading,
    questions,
    total,
    index,
    current,
    isAnswered,
    answeredCount,
    answers,
    goPrev,
    goNext,
    goTo,
    submit,
    isSubmitting,
    retake,
    submitted,
    submission,
    graded,
    score,
    percent,
    elapsed,
    band,
    suggestionFor,
    isCompleted,
    isMarkingComplete,
    handleMarkComplete,
    courseHref: `/profile/${userId}/learn/${courseId}`,
    myCoursesHref: `/profile/${userId}/my-purchases?type=course`,
    courseTitle: courseDetail?.title,
    quizTitle,
    nextHref,
  };
};

export default useContainer;
