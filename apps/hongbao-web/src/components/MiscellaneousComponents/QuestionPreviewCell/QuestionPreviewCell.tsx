import { getQuestionPreview } from "@/utils/questionPreview";
import { QuestionType } from "@repo/shared";
import { Text } from "@mantine/core";
import React from "react";

interface Props {
  question?: {
    title?: string | null;
    type?: QuestionType | string | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: any;
  } | null;
}

/** Table cell for a question: its own content as the main line (so rows are
 * told apart), with the shared instruction title underneath. */
const QuestionPreviewCell: React.FC<Props> = ({ question }) => {
  const preview = getQuestionPreview(question);
  const title = question?.title?.trim();
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <Text size="sm" fw={500} lineClamp={2} c={preview ? undefined : "dimmed"}>
        {preview || "No content yet"}
      </Text>
      {title && (
        <Text size="xs" c="dimmed" lineClamp={1}>
          {title}
        </Text>
      )}
    </div>
  );
};

export default QuestionPreviewCell;
