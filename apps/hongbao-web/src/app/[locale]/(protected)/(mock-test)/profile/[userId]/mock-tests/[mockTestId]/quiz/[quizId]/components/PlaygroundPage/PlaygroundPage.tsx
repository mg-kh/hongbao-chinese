"use client";

import QuestionCard from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/QuestionCard";
import MockTestAccessState from "@/app/[locale]/(protected)/(profile)/profile/[userId]/mock-tests/[mockTestId]/components/MockTestDetailPage/components/MockTestAccessState/MockTestAccessState";
import ExamConfirmModal from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamConfirmModal/ExamConfirmModal";
import ExamIntro from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamIntro/ExamIntro";
import ExamResult from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamResult/ExamResult";
import ExamTopBar from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamTopBar/ExamTopBar";
import PlaygroundEmptyState from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/PlaygroundEmptyState/PlaygroundEmptyState";
import QuestionMap from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/QuestionMap/QuestionMap";
import SectionHeader from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/SectionHeader/SectionHeader";
import useContainer from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/useContainer";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { TPlaygroundConfig } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { Button, Text } from "@mantine/core";
import { ArrowRightIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import { FormProvider } from "react-hook-form";

interface Props {
  config: TPlaygroundConfig;
}

/** Plays a quiz exam-style: timed parts, a question map, server grading.
 * Used for mock tests and for a course's final assessment. */
const PlaygroundPage: React.FC<Props> = ({ config }) => {
  const {
    isLoading,
    accessError,
    isNotFound,
    isError,
    quiz,
    parts,
    totalQuestions,
    totalMinutes,
    hasUntimedPart,
    form,
    answeredSubs,
    answeredCount,
    status,
    part,
    partIndex,
    isLastPart,
    partUnanswered,
    totalUnanswered,
    timeLeft,
    isTimeLow,
    start,
    retake,
    confirm,
    requestConfirm,
    closeConfirm,
    handleConfirm,
    isSubmitting,
    scrollToQuestion,
    partResults,
    score,
    scoreTotal,
    percent,
    band,
    elapsed,
    backHref,
    accessHref,
  } = useContainer(config);
  const { labels } = config;
  const t = useTranslations("MockTestPlay");

  if (isLoading) return <LoaderComponent h={320} />;

  if (accessError) {
    return <MockTestAccessState error={accessError} backHref={accessHref} />;
  }

  if (isError) {
    return (
      <PlaygroundEmptyState
        title={labels.errorTitle}
        description={t("error_description")}
        backHref={backHref}
        backLabel={labels.back}
      />
    );
  }

  if (isNotFound || !quiz) {
    return (
      <PlaygroundEmptyState
        title={labels.notFoundTitle}
        description={labels.notFoundDescription}
        backHref={backHref}
        backLabel={labels.back}
      />
    );
  }

  if (!totalQuestions) {
    return (
      <PlaygroundEmptyState
        title={t("no_questions_title")}
        description={labels.noQuestionsDescription}
        backHref={backHref}
        backLabel={labels.back}
      />
    );
  }

  return (
    <FormProvider {...form}>
      {status === "intro" && (
        <ExamIntro
          quiz={quiz}
          parts={parts}
          totalMinutes={totalMinutes}
          hasUntimedPart={hasUntimedPart}
          onStart={start}
          backHref={backHref}
          backLabel={labels.back}
          breadcrumbs={config.breadcrumbs(quiz)}
          eyebrow={config.eyebrow(quiz)}
        />
      )}

      {status === "playing" && part && (
        <div className="flex! flex-col! gap-3!">
          <ExamTopBar
            title={quiz.title}
            partNumber={partIndex + 1}
            partCount={parts.length}
            answeredCount={answeredCount}
            totalQuestions={totalQuestions}
            timeLeft={timeLeft}
            isTimeLow={isTimeLow}
            onExit={() => requestConfirm("exit")}
            onSubmit={() => requestConfirm("submit")}
          />

          <div className="grid! grid-cols-1! items-start! gap-3! lg:grid-cols-[minmax(0,1fr)_232px]!">
            <div className="flex! min-w-0! flex-col! gap-3!">
              <SectionHeader
                key={part.id}
                part={part}
                partNumber={partIndex + 1}
              />

              {part.questions.map((question, i) => (
                <div
                  key={question.id}
                  id={`question-${question.id}`}
                  aria-label={t("Exam.question_number", {
                    number: part.startNumber + i,
                  })}
                  className="scroll-mt-40!"
                >
                  <QuestionCard
                    question={question}
                    compact
                  />
                </div>
              ))}

              <div className="flex! flex-col! items-stretch! gap-3! pt-1! sm:flex-row! sm:items-center! sm:justify-between!">
                <Text size="sm" c="gray.6">
                  {partUnanswered > 0
                    ? t("Exam.unanswered_warning", { count: partUnanswered })
                    : t("Exam.part_done")}
                </Text>
                {isLastPart ? (
                  <Button
                    key="submit"
                    size="sm"
                    radius="md"
                    color="hongbao-red"
                    rightSection={
                      <PaperPlaneTiltIcon size={16} weight="fill" />
                    }
                    loading={isSubmitting}
                    onClick={() => requestConfirm("submit")}
                  >
                    {t("Exam.submit")}
                  </Button>
                ) : (
                  <Button
                    key="next"
                    size="sm"
                    radius="md"
                    color="hongbao-red"
                    rightSection={<ArrowRightIcon size={16} />}
                    onClick={() => requestConfirm("next")}
                  >
                    {t("Exam.next_part")}
                  </Button>
                )}
              </div>
            </div>

            <QuestionMap
              parts={parts}
              partIndex={partIndex}
              answeredSubs={answeredSubs}
              onJump={scrollToQuestion}
            />
          </div>
        </div>
      )}

      {status === "submitted" && (
        <ExamResult
          quizTitle={quiz.title}
          partResults={partResults}
          score={score}
          total={scoreTotal}
          percent={percent}
          band={band}
          elapsed={elapsed}
          onRetake={retake}
          backHref={backHref}
          backLabel={labels.back}
        />
      )}

      <ExamConfirmModal
        kind={confirm}
        unansweredCount={confirm === "next" ? partUnanswered : totalUnanswered}
        onClose={closeConfirm}
        onConfirm={handleConfirm}
        loading={isSubmitting}
      />
    </FormProvider>
  );
};

export default PlaygroundPage;
