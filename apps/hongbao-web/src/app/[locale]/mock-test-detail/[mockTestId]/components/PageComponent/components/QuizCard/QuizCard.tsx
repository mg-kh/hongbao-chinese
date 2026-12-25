import { TMockTestDetailQuiz } from "@/hooks/global-data-fetching/useMockTestDetail";
import { Paper, Text } from "@mantine/core";
import React from "react";

interface Props {
  quiz: TMockTestDetailQuiz;
  /** Position in the mock test, 0-based. */
  index: number;
}

/**
 * One old question set included in the mock test - overview only, no content.
 * Old questions have no cover image, so the card is text-first: a numbered
 * tile, with the title and an optional short description beside it.
 */
const QuizCard: React.FC<Props> = ({ quiz, index }) => (
  <Paper
    p={14}
    bdrs={14}
    className="flex! h-full! items-start! gap-2.5! border! border-gray-100!"
  >
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-hongbao-gold-50 text-sm font-extrabold text-hongbao-gold-700 tabular-nums">
      {String(index + 1).padStart(2, "0")}
    </span>

    {/* title and description share one column, so the description lines up under the title */}
    <div className="flex min-h-9 min-w-0 flex-1 flex-col justify-center gap-1">
      <Text
        size="sm"
        fw={700}
        lineClamp={2}
        c="var(--hb-text)"
        className="leading-snug!"
      >
        {quiz.title}
      </Text>

      {quiz.description && (
        <Text size="xs" c="gray.6" lineClamp={3}>
          {quiz.description}
        </Text>
      )}
    </div>
  </Paper>
);

export default QuizCard;
