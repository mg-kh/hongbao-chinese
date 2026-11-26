import { TPartResult } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { Progress, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  result: TPartResult;
  partNumber: number;
}

/** One part's score as a labelled bar. */
const PartScoreRow: React.FC<Props> = ({ result, partNumber }) => {
  const t = useTranslations("MockTestPlay");
  const total = result.graded.length;
  const percent = total ? Math.round((result.score / total) * 100) : 0;
  const color =
    percent >= 85 ? "green" : percent >= 60 ? "hongbao-gold" : "hongbao-red";

  return (
    <div className="flex! flex-col! gap-1.5!">
      <div className="flex! items-baseline! justify-between! gap-3!">
        <Text size="sm" fw={600} c="gray.8" lineClamp={1}>
          <span className="text-gray-500!">
            {t("Intro.part", { number: partNumber })} ·{" "}
          </span>
          {result.part.title ?? t("Exam.default_part")}
        </Text>
        <Text size="sm" fw={700} c="gray.8" className="shrink-0! tabular-nums!">
          {result.score}/{total}
          <span className="ml-1.5! text-xs! font-semibold! text-gray-500!">
            {percent}%
          </span>
        </Text>
      </div>
      <Progress
        value={percent}
        color={color}
        size="md"
        radius="xl"
        className="bg-gray-100!"
        aria-label={t("Intro.part", { number: partNumber })}
      />
    </div>
  );
};

export default PartScoreRow;
