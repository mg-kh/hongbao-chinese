import { TExamPart } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import useContainer from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/SectionHeader/useContainer";
import { Badge, Button, Paper, Text } from "@mantine/core";
import { ClockIcon, HeadphonesIcon, PlayIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

/** Hides the player's ⋮ menu items (download, playback speed, cast); the
 * right-click "Save audio as…" is blocked separately. Spread because React's
 * types don't list these attributes yet. */
const AUDIO_LOCKDOWN = {
  controlsList: "nodownload noplaybackrate noremoteplayback",
};

interface Props {
  part: TExamPart;
  partNumber: number;
}

/** The current part's title, instructions and listening audio. */
const SectionHeader: React.FC<Props> = ({ part, partNumber }) => {
  const t = useTranslations("MockTestPlay");
  const lastNumber = part.startNumber + part.questions.length - 1;
  const { audioRef, isAutoplayBlocked, playAudio, onAudioPlay } = useContainer(
    part.audioUrl,
  );

  return (
    <Paper
      withBorder
      bdrs={14}
      className="flex! flex-col! gap-3! border-gray-200! bg-surface! p-4!"
    >
      <div className="flex! flex-col! gap-1.5!">
        <div className="flex! flex-wrap! items-center! gap-1.5!">
          <Badge size="sm" radius="sm" variant="filled" color="hongbao-red">
            {t("Intro.part", { number: partNumber })}
          </Badge>
          <Badge size="sm" radius="sm" variant="light" color="gray">
            {t("Exam.question_range", {
              from: part.startNumber,
              to: lastNumber,
            })}
          </Badge>
          {part.timeLimit && (
            <Badge
              size="sm"
              radius="sm"
              variant="light"
              color="hongbao-gold"
              leftSection={<ClockIcon size={11} weight="fill" />}
            >
              {t("Intro.minutes", { minutes: part.timeLimit })}
            </Badge>
          )}
        </div>
        <Text fw={800} size="md" c="gray.9" className="leading-snug!">
          {part.title ?? t("Exam.default_part")}
        </Text>
        {part.description && (
          <Text
            size="xs"
            c="gray.6"
            className="whitespace-pre-line! leading-relaxed!"
          >
            {part.description}
          </Text>
        )}
      </div>

      {part.audioUrl && (
        <div className="flex! flex-col! gap-2! rounded-xl! border! border-hongbao-gold-200! bg-hongbao-gold-50/60! p-2.5!">
          <Text
            size="xs"
            fw={700}
            className="flex! items-center! gap-1.5! text-hongbao-gold-800! dark:text-night-gold!"
          >
            <HeadphonesIcon size={15} weight="fill" />
            {t("Exam.listen")}
          </Text>
          <audio
            ref={audioRef}
            controls
            preload="auto"
            src={part.audioUrl}
            {...AUDIO_LOCKDOWN}
            onContextMenu={(e) => e.preventDefault()}
            onPlay={onAudioPlay}
            className="h-9! w-full!"
          >
            {t("Exam.audio_unsupported")}
          </audio>
          {isAutoplayBlocked && (
            <div className="flex! flex-col! items-start! gap-2! sm:flex-row! sm:items-center! sm:justify-between!">
              <Text size="xs" c="gray.7">
                {t("Exam.audio_blocked")}
              </Text>
              <Button
                size="xs"
                radius="md"
                color="hongbao-gold"
                leftSection={<PlayIcon size={12} weight="fill" />}
                onClick={playAudio}
                className="shrink-0!"
              >
                {t("Exam.play_audio")}
              </Button>
            </div>
          )}
        </div>
      )}
    </Paper>
  );
};

export default SectionHeader;
