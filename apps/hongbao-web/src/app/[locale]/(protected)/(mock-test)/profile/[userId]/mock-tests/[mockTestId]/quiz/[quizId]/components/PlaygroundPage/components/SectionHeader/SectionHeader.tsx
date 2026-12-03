import { TExamPart } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import useContainer from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/SectionHeader/useContainer";
import AudioPlayerCard from "@/components/AudioPlayerCard/AudioPlayerCard";
import { Badge, Button, Paper, Text } from "@mantine/core";
import { ClockIcon, PlayIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  part: TExamPart;
  partNumber: number;
}

/** The current part's title, instructions and listening audio. */
const SectionHeader: React.FC<Props> = ({ part, partNumber }) => {
  const t = useTranslations("MockTestPlay");
  const lastNumber = part.startNumber + part.questions.length - 1;
  const { audioRef, player, isAutoplayBlocked, playAudio } = useContainer(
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
        <div className="flex! flex-col! gap-2!">
          {/* No `controls`: the card below is the only UI, so there's no
              native download / speed / cast menu to lock down. */}
          <audio ref={audioRef} preload="auto" src={part.audioUrl}>
            {t("Exam.audio_unsupported")}
          </audio>
          <AudioPlayerCard
            label={t("Exam.listen")}
            rate={1}
            onTogglePlay={player.togglePlay}
            onSeek={player.seek}
            isPlaying={player.isPlaying}
            currentTime={player.currentTime}
            duration={player.duration}
          />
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
