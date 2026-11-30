import { Button, Paper, Progress, Text } from "@mantine/core";
import { PaperPlaneTiltIcon, TimerIcon, XIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  title: string;
  partNumber: number;
  partCount: number;
  answeredCount: number;
  totalQuestions: number;
  /** "mm:ss" for a timed part; null when untimed. */
  timeLeft: string | null;
  isTimeLow: boolean;
  onExit: () => void;
  onSubmit: () => void;
}

/** Sticky exam header: where you are, how much is done, and the clock. */
const ExamTopBar: React.FC<Props> = ({
  title,
  partNumber,
  partCount,
  answeredCount,
  totalQuestions,
  timeLeft,
  isTimeLow,
  onExit,
  onSubmit,
}) => {
  const t = useTranslations("MockTestPlay.Exam");

  return (
    <Paper
      withBorder
      bdrs={14}
      className="sticky! top-[88px]! z-20! border-gray-200! bg-surface/95! px-3! py-2! shadow-sm! backdrop-blur-md! sm:px-4!"
    >
      <div className="flex! items-center! gap-2! sm:gap-3!">
        <Button
          variant="subtle"
          color="gray"
          radius="md"
          size="compact-sm"
          px={6}
          onClick={onExit}
          aria-label={t("exit")}
          className="shrink-0!"
        >
          <XIcon size={18} />
        </Button>

        <div className="flex! min-w-0! flex-1! flex-col! sm:flex-row! sm:items-baseline! sm:gap-3!">
          <Text size="sm" fw={700} c="gray.8" lineClamp={1}>
            {title}
          </Text>
          <Text size="xs" c="gray.6" className="shrink-0!">
            {t("part_of", { number: partNumber, total: partCount })}
            <span className="mx-1.5! text-gray-300!">·</span>
            {t("answered", { answered: answeredCount, total: totalQuestions })}
          </Text>
        </div>

        {/* countdown - aria-live off so screen readers aren't read every tick */}
        <div
          role="timer"
          aria-live="off"
          aria-label={t("time_left")}
          className={`flex! shrink-0! items-center! gap-1.5! rounded-lg! px-2.5! py-1! font-mono! text-sm! font-bold! tabular-nums! transition-colors! duration-300! ${
            timeLeft === null
              ? "bg-gray-100! text-gray-500!"
              : isTimeLow
                ? "animate-pulse! bg-hongbao-red-600! text-white!"
                : "bg-hongbao-red-50! text-hongbao-red-700! dark:text-night-red!"
          }`}
        >
          <TimerIcon size={14} weight="bold" />
          {timeLeft ?? t("untimed")}
        </div>

        <Button
          size="xs"
          radius="md"
          color="hongbao-red"
          variant="light"
          onClick={onSubmit}
          leftSection={<PaperPlaneTiltIcon size={15} weight="fill" />}
          className="hidden! shrink-0! sm:inline-flex!"
        >
          {t("submit")}
        </Button>
      </div>

      <Progress
        value={totalQuestions ? (answeredCount / totalQuestions) * 100 : 0}
        size={3}
        radius="xl"
        color="hongbao-red"
        mt={8}
        className="bg-gray-100!"
        aria-hidden
      />
    </Paper>
  );
};

export default ExamTopBar;
