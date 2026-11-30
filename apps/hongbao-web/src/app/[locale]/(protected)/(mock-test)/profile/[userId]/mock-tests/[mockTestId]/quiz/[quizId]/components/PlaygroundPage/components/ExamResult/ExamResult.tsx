import PartScoreRow from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamResult/components/PartScoreRow/PartScoreRow";
import ReviewItem from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamResult/components/ReviewItem/ReviewItem";
import useContainer from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamResult/useContainer";
import { TPartResult } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { Link } from "@/i18n/navigation";
import {
  Badge,
  Button,
  Paper,
  RingProgress,
  SegmentedControl,
  Text,
} from "@mantine/core";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  MinusCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  quizTitle: string;
  partResults: TPartResult[];
  score: number;
  total: number;
  percent: number;
  band: {
    title: string;
    body: string;
    tone: "success" | "attention" | "danger";
  };
  /** Seconds from start to submit. */
  elapsed: number;
  onRetake: () => void;
  backHref: string;
}

const toneStyles = {
  success: { ring: "green", text: "text-green-700! dark:text-night-green!" },
  attention: {
    ring: "hongbao-gold",
    text: "text-hongbao-gold-800! dark:text-night-gold!",
  },
  danger: {
    ring: "hongbao-red",
    text: "text-hongbao-red-700! dark:text-night-red!",
  },
};

const ExamResult: React.FC<Props> = ({
  quizTitle,
  partResults,
  score,
  total,
  percent,
  band,
  elapsed,
  onRetake,
  backHref,
}) => {
  const t = useTranslations("MockTestPlay.Result");
  const tp = useTranslations("MockTestPlay");
  const {
    filter,
    setFilter,
    wrongCount,
    skippedCount,
    reviewParts,
    elapsedMinutes,
    elapsedSeconds,
  } = useContainer(partResults, elapsed);
  const tone = toneStyles[band.tone];

  return (
    <div className="flex! flex-col! gap-5!">
      {/* headline */}
      <Paper
        withBorder
        bdrs={24}
        className="flex! flex-col! gap-6! border-gray-200! bg-surface! p-5! shadow-sm! sm:p-7!"
      >
        <div className="flex! flex-col! items-center! gap-6! text-center! sm:flex-row! sm:text-left!">
          <RingProgress
            size={144}
            thickness={13}
            roundCaps
            sections={[{ value: percent, color: tone.ring }]}
            label={
              <div className="flex! flex-col! items-center!">
                <Text fw={800} className={`text-3xl! ${tone.text}`}>
                  {percent}%
                </Text>
                <Text size="xs" c="gray.5" fw={600}>
                  {score}/{total}
                </Text>
              </div>
            }
            className="shrink-0!"
          />
          <div className="flex! min-w-0! flex-1! flex-col! gap-2!">
            <Text
              size="xs"
              fw={700}
              c="gray.5"
              className="uppercase! tracking-[0.12em]!"
            >
              {quizTitle}
            </Text>
            <Text fw={800} className="text-2xl! text-gray-900!">
              {band.title}
            </Text>
            <Text size="sm" c="gray.6" className="leading-relaxed!">
              {band.body}
            </Text>
            <div className="mt-1! flex! flex-wrap! justify-center! gap-2! sm:justify-start!">
              <Badge
                size="sm"
                radius="sm"
                variant="light"
                color="green"
                leftSection={<CheckCircleIcon size={11} weight="fill" />}
              >
                {t("correct_count", { count: score })}
              </Badge>
              {wrongCount > 0 && (
                <Badge
                  size="sm"
                  radius="sm"
                  variant="light"
                  color="red"
                  leftSection={<XCircleIcon size={11} weight="fill" />}
                >
                  {t("wrong_count", { count: wrongCount })}
                </Badge>
              )}
              {skippedCount > 0 && (
                <Badge
                  size="sm"
                  radius="sm"
                  variant="light"
                  color="gray"
                  leftSection={<MinusCircleIcon size={11} weight="fill" />}
                >
                  {t("skipped_count", { count: skippedCount })}
                </Badge>
              )}
              <Badge
                size="sm"
                radius="sm"
                variant="light"
                color="gray"
                leftSection={<ClockIcon size={11} weight="fill" />}
              >
                {elapsedMinutes > 0
                  ? t("elapsed_minutes", {
                      minutes: elapsedMinutes,
                      seconds: elapsedSeconds,
                    })
                  : t("elapsed_seconds", { seconds: elapsedSeconds })}
              </Badge>
            </div>
          </div>
        </div>

        {/* per part */}
        {partResults.length > 1 && (
          <div className="flex! flex-col! gap-3! border-t! border-gray-100! pt-5!">
            <Text size="sm" fw={700} c="gray.8">
              {t("by_part")}
            </Text>
            {partResults.map((r, i) => (
              <PartScoreRow key={r.part.id} result={r} partNumber={i + 1} />
            ))}
          </div>
        )}

        <div className="flex! flex-col-reverse! gap-2.5! sm:flex-row! sm:justify-end!">
          <Button
            component={Link}
            href={backHref}
            variant="default"
            size="md"
            radius="md"
            leftSection={<ArrowLeftIcon size={15} weight="bold" />}
          >
            {tp("back_to_sets")}
          </Button>
          <Button
            onClick={onRetake}
            size="md"
            radius="md"
            color="hongbao-red"
            leftSection={<ArrowCounterClockwiseIcon size={15} weight="bold" />}
          >
            {t("retake")}
          </Button>
        </div>
      </Paper>

      {/* review */}
      <div className="flex! flex-col! gap-3!">
        <div className="flex! flex-wrap! items-center! justify-between! gap-3!">
          <Text
            size="11px"
            fw={700}
            c="gray.5"
            className="uppercase! tracking-[0.12em]!"
          >
            {t("review")}
          </Text>
          <SegmentedControl
            size="xs"
            radius="md"
            value={filter}
            onChange={setFilter}
            data={[
              { value: "all", label: t("filter_all") },
              { value: "wrong", label: t("filter_missed") },
            ]}
          />
        </div>

        {reviewParts.length === 0 ? (
          <Paper
            withBorder
            bdrs={16}
            className="border-dashed! border-gray-300! bg-gray-50/60! p-6!"
          >
            <Text ta="center" size="sm" c="gray.6">
              {t("nothing_missed")}
            </Text>
          </Paper>
        ) : (
          reviewParts.map(({ partNumber, result, items }) => (
            <div key={result.part.id} className="flex! flex-col! gap-2.5!">
              {partResults.length > 1 && (
                <Text size="sm" fw={700} c="gray.7" className="pt-1!">
                  {tp("Intro.part", { number: partNumber })} ·{" "}
                  {result.part.title ?? tp("Exam.default_part")}
                </Text>
              )}
              {items.map(({ graded, number }) => (
                <ReviewItem
                  key={graded.question.id}
                  graded={graded}
                  number={number}
                />
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ExamResult;
