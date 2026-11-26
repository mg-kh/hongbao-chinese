import { QuizAnswersFormField } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/quiz-answers-schema";
import {
  TExamConfirm,
  TExamPart,
  TExamStatus,
  TMockTestQuiz,
  TPartResult,
} from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { toAccessError } from "@/hooks/global-data-fetching/useLearnMockTestDetail";
import { useRouter } from "@/i18n/navigation";
import {
  gradeQuestion,
  isAnswerGiven,
  normalizeQuestion,
} from "@/utils/quizGrading";
import { notifications } from "@mantine/notifications";
import { isAxiosError } from "axios";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

/** Question content doesn't change mid-attempt; don't refetch under the user. */
const QUIZ_STALE_TIME = 10 * 60 * 1000;
/** The countdown turns urgent in its final minute. */
const LOW_TIME_SECONDS = 60;

const EMPTY_ANSWERS: QuizAnswersFormField["answers"] = {};
const EMPTY_PARTS: TExamPart[] = [];
const EMPTY_RESULTS: TPartResult[] = [];

/** Sections in order, minus empty ones, plus a final part for any questions
 * not filed under a section. Numbering runs across the whole exam. */
const buildParts = (quiz?: TMockTestQuiz): TExamPart[] => {
  if (!quiz) return EMPTY_PARTS;
  const raw = [
    ...quiz.sections.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      timeLimit: s.timeLimit,
      audioUrl: s.audioUrl,
      questions: s.questions,
    })),
    {
      id: "unsectioned",
      title: null,
      description: null,
      timeLimit: null,
      audioUrl: null,
      questions: quiz.questions,
    },
  ].filter((p) => p.questions.length > 0);

  let next = 1;
  return raw.map((p) => {
    const part = {
      ...p,
      questions: p.questions.map(normalizeQuestion),
      startNumber: next,
    };
    next += p.questions.length;
    return part;
  });
};

/** Headline band on the results screen: `MockTestPlay.Result.band.<key>`. */
const bandFor = (percent: number) => {
  if (percent >= 85) return { key: "excellent", tone: "success" as const };
  if (percent >= 60) return { key: "pass", tone: "attention" as const };
  return { key: "fail", tone: "danger" as const };
};

const formatClock = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const useContainer = () => {
  const t = useTranslations("MockTestPlay");
  const router = useRouter();
  const { userId, mockTestId, quizId } = useParams<{
    userId: string;
    mockTestId: string;
    quizId: string;
  }>();

  // ---------- data ----------
  const {
    data: quiz,
    error,
    isLoading,
  } = useApiQuery<{ data: TMockTestQuiz }, TMockTestQuiz>({
    url: `learn/mock-test-detail/${mockTestId}/quiz/${quizId}`,
    enabled: !!mockTestId && !!quizId,
    select: (data) => data?.data,
    key: ["learn-mock-test-quiz", mockTestId, quizId],
    staleTime: QUIZ_STALE_TIME,
    refetchOnWindowFocus: false,
    // 403/404 won't change by retrying.
    retry: (count, err) =>
      !toAccessError(err) &&
      !(isAxiosError(err) && err.response?.status === 404) &&
      count < 2,
  });

  const accessError = useMemo(() => toAccessError(error), [error]);
  const isNotFound = isAxiosError(error) && error.response?.status === 404;
  // Anything else (5xx, network) gets a generic message, not "not found".
  const isError = !!error && !accessError && !isNotFound;

  const parts = useMemo(() => buildParts(quiz), [quiz]);
  const totalQuestions = parts.reduce((n, p) => n + p.questions.length, 0);
  const totalMinutes = parts.reduce((n, p) => n + (p.timeLimit ?? 0), 0);
  const hasUntimedPart = parts.some((p) => !p.timeLimit);

  // ---------- answers ----------
  const form = useForm<QuizAnswersFormField>({
    defaultValues: { answers: {} },
  });
  const { control, reset } = form;
  const answers = useWatch({ control, name: "answers" }) ?? EMPTY_ANSWERS;
  const isAnswered = (questionId: string) => isAnswerGiven(answers[questionId]);

  const answeredCount = parts.reduce(
    (n, p) => n + p.questions.filter((q) => isAnswered(q.id)).length,
    0,
  );

  // ---------- exam flow ----------
  const [status, setStatus] = useState<TExamStatus>("intro");
  const [partIndex, setPartIndex] = useState(0);
  const [confirm, setConfirm] = useState<TExamConfirm>(null);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(0);

  // The countdown is a deadline rather than a decrementing counter, so a
  // throttled background tab still ends the part on time.
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const firedDeadline = useRef<number | null>(null);

  const part = parts[partIndex];
  const isLastPart = partIndex === parts.length - 1;
  const partUnanswered = part
    ? part.questions.filter((q) => !isAnswered(q.id)).length
    : 0;
  const totalUnanswered = totalQuestions - answeredCount;

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const enterPart = (index: number) => {
    const limit = parts[index]?.timeLimit;
    const at = Date.now();
    setPartIndex(index);
    setNow(at);
    setDeadline(limit ? at + limit * 60_000 : null);
    scrollToTop();
  };

  const start = () => {
    reset({ answers: {} });
    startedAt.current = Date.now();
    setElapsed(0);
    setStatus("playing");
    enterPart(0);
  };

  const finish = () => {
    setDeadline(null);
    setConfirm(null);
    setElapsed(Math.round((Date.now() - startedAt.current) / 1000));
    setStatus("submitted");
    scrollToTop();
  };

  const goNextPart = () => {
    setConfirm(null);
    enterPart(partIndex + 1);
  };

  const handleTimeUp = () => {
    if (isLastPart) {
      finish();
      notifications.show({
        title: t("Exam.time_up_title"),
        message: t("Exam.time_up_submit"),
        color: "hongbao-red",
      });
      return;
    }
    setConfirm(null);
    enterPart(partIndex + 1);
    notifications.show({
      title: t("Exam.time_up_title"),
      message: t("Exam.time_up_next", { number: partIndex + 2 }),
      color: "hongbao-gold",
    });
  };

  // The interval keeps the handler it was created with; read the latest one.
  const onTimeUp = useRef(handleTimeUp);
  useEffect(() => {
    onTimeUp.current = handleTimeUp;
  });

  useEffect(() => {
    if (deadline === null) return;
    const id = window.setInterval(() => {
      const at = Date.now();
      setNow(at);
      if (at >= deadline && firedDeadline.current !== deadline) {
        firedDeadline.current = deadline;
        onTimeUp.current();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [deadline]);

  // Closing or reloading the tab mid-exam loses every answer.
  useEffect(() => {
    if (status !== "playing") return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  const remaining =
    deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));

  const backHref = `/profile/${userId}/mock-tests/${mockTestId}`;

  const requestConfirm = (kind: TExamConfirm) => setConfirm(kind);
  const closeConfirm = () => setConfirm(null);
  const handleConfirm = () => {
    if (confirm === "next") goNextPart();
    else if (confirm === "submit") finish();
    else if (confirm === "exit") {
      setConfirm(null);
      router.push(backHref);
    }
  };

  const scrollToQuestion = (questionId: string) =>
    document
      .getElementById(`question-${questionId}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });

  const retake = () => {
    reset({ answers: {} });
    setStatus("intro");
    setPartIndex(0);
    scrollToTop();
  };

  // ---------- results ----------
  const partResults = useMemo<TPartResult[]>(
    () =>
      status !== "submitted"
        ? EMPTY_RESULTS
        : parts.map((p) => {
            const graded = p.questions.map((q) =>
              gradeQuestion(q, answers[q.id]),
            );
            return {
              part: p,
              graded,
              score: graded.filter((g) => g.isCorrect).length,
            };
          }),
    [status, parts, answers],
  );

  const score = partResults.reduce((n, r) => n + r.score, 0);
  const percent = totalQuestions
    ? Math.round((score / totalQuestions) * 100)
    : 0;
  const { key: bandKey, tone } = bandFor(percent);
  const band = {
    title: t(`Result.band.${bandKey}.title`),
    body: t(`Result.band.${bandKey}.body`),
    tone,
  };

  return {
    // data
    isLoading,
    accessError,
    isNotFound,
    isError,
    quiz,
    parts,
    totalQuestions,
    totalMinutes,
    hasUntimedPart,
    // answering
    form,
    isAnswered,
    answeredCount,
    // flow
    status,
    part,
    partIndex,
    isLastPart,
    partUnanswered,
    totalUnanswered,
    timeLeft: remaining === null ? null : formatClock(remaining),
    isTimeLow: remaining !== null && remaining <= LOW_TIME_SECONDS,
    start,
    retake,
    confirm,
    requestConfirm,
    closeConfirm,
    handleConfirm,
    scrollToQuestion,
    // results
    partResults,
    score,
    percent,
    band,
    elapsed,
    // links
    backHref,
    mockTestsHref: `/profile/${userId}/mock-tests`,
  };
};

export default useContainer;
