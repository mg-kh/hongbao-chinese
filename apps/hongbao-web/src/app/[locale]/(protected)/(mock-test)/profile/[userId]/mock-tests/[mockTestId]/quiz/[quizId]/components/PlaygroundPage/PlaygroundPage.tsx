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
import { Button, Text } from "@mantine/core";
import { ArrowRightIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import { FormProvider } from "react-hook-form";

const PlaygroundPage: React.FC = () => {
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
    isAnswered,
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
    scrollToQuestion,
    partResults,
    score,
    percent,
    band,
    elapsed,
    backHref,
    mockTestsHref,
  } = useContainer();
  const t = useTranslations("MockTestPlay");

  if (isLoading) return <LoaderComponent h={320} />;

  if (accessError) {
    return <MockTestAccessState error={accessError} backHref={mockTestsHref} />;
  }

  if (isError) {
    return (
      <PlaygroundEmptyState
        title={t("error_title")}
        description={t("error_description")}
        backHref={backHref}
      />
    );
  }

  if (isNotFound || !quiz) {
    return (
      <PlaygroundEmptyState
        title={t("not_found_title")}
        description={t("not_found_description")}
        backHref={backHref}
      />
    );
  }

  if (!totalQuestions) {
    return (
      <PlaygroundEmptyState
        title={t("no_questions_title")}
        description={t("no_questions_description")}
        backHref={backHref}
      />
    );
  }

  return (
    <FormProvider {...form}>
      {status === "intro" && (
        <ExamIntro
          quiz={quiz}
          parts={parts}
          totalQuestions={totalQuestions}
          totalMinutes={totalMinutes}
          hasUntimedPart={hasUntimedPart}
          onStart={start}
          backHref={backHref}
          mockTestsHref={mockTestsHref}
        />
      )}

      {status === "playing" && part && (
        <div className="flex! flex-col! gap-5!">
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

          <div className="grid! grid-cols-1! items-start! gap-5! lg:grid-cols-[minmax(0,1fr)_272px]!">
            <div className="flex! min-w-0! flex-col! gap-4!">
              <SectionHeader
                key={part.id}
                part={part}
                partNumber={partIndex + 1}
              />

              {part.questions.map((question, i) => (
                <div
                  key={question.id}
                  id={`question-${question.id}`}
                  className="flex! scroll-mt-40! flex-col! gap-2!"
                >
                  <Text
                    size="xs"
                    fw={700}
                    c="gray.5"
                    className="uppercase! tracking-[0.12em]!"
                  >
                    {t("Exam.question_number", {
                      number: part.startNumber + i,
                    })}
                  </Text>
                  <QuestionCard question={question} />
                </div>
              ))}

              <div className="flex! flex-col! items-stretch! gap-3! pt-2! sm:flex-row! sm:items-center! sm:justify-between!">
                <Text size="sm" c="gray.6">
                  {partUnanswered > 0
                    ? t("Exam.unanswered_warning", { count: partUnanswered })
                    : t("Exam.part_done")}
                </Text>
                {isLastPart ? (
                  <Button
                    key="submit"
                    size="md"
                    radius="md"
                    color="hongbao-red"
                    rightSection={
                      <PaperPlaneTiltIcon size={16} weight="fill" />
                    }
                    onClick={() => requestConfirm("submit")}
                  >
                    {t("Exam.submit")}
                  </Button>
                ) : (
                  <Button
                    key="next"
                    size="md"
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
              isAnswered={isAnswered}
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
          total={totalQuestions}
          percent={percent}
          band={band}
          elapsed={elapsed}
          onRetake={retake}
          backHref={backHref}
        />
      )}

      <ExamConfirmModal
        kind={confirm}
        unansweredCount={confirm === "next" ? partUnanswered : totalUnanswered}
        onClose={closeConfirm}
        onConfirm={handleConfirm}
      />
    </FormProvider>
  );
};

export default PlaygroundPage;
