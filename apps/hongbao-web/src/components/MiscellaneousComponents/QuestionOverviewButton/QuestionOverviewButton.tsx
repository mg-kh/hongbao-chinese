"use client";

import { ActionIcon, HoverCard, ScrollArea, Text } from "@mantine/core";
import { IconEye } from "@tabler/icons-react";
import React from "react";
import { TQuizQuestion } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import QuestionOverview from "@/components/MiscellaneousComponents/QuestionOverviewButton/components/QuestionOverview/QuestionOverview";

interface Props {
  // Dashboard question types differ slightly from the learner's; the card
  // only reads the shared fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  question: any;
  /** Preview with the compact exam layout (mock tests). */
  compact?: boolean;
}

/** Eye button for question tables: hover it to preview the question as the
 * learner sees it. */
const QuestionOverviewButton: React.FC<Props> = ({
  question,
  compact = false,
}) => {
  if (!question) return null;
  return (
    <HoverCard
      width={520}
      position="right-start"
      shadow="md"
      openDelay={150}
      closeDelay={150}
      withinPortal
      // With the default "absolute" strategy, a tall card opened from a row
      // near the bottom extends the page height: a scrollbar appears, the
      // layout shifts, the card is repositioned, the scrollbar disappears,
      // and it loops (the page jitters up and down). A fixed card never
      // affects document height, and shift keeps it inside the viewport.
      floatingStrategy="fixed"
      middlewares={{ flip: true, shift: { padding: 8 } }}
    >
      <HoverCard.Target>
        <ActionIcon
          variant="transparent"
          aria-label="Overview"
          // The row itself navigates to the editor on click.
          onClick={(e) => e.stopPropagation()}
        >
          <IconEye />
        </ActionIcon>
      </HoverCard.Target>
      <HoverCard.Dropdown
        p={12}
        className="rounded-2xl!"
        // React events bubble through portals, so keep clicks inside the
        // preview from triggering the table row.
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-2 px-1">
          <IconEye size={18} className="text-gray-500" />
          <Text fw={600} size="sm">
            Overview
          </Text>
        </div>
        <ScrollArea.Autosize mah="65vh" type="auto">
          <QuestionOverview
            question={question as TQuizQuestion}
            compact={compact}
          />
        </ScrollArea.Autosize>
      </HoverCard.Dropdown>
    </HoverCard>
  );
};

export default QuestionOverviewButton;
