import { Badge, Box, Group, Text } from "@mantine/core";
import { SealQuestionIcon, VideoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  title?: string;
  type: "video" | "quiz";
}

const CurriculumRow: React.FC<Props> = ({ title, type }) => {
  const t = useTranslations("CourseDetail.PageComponent");
  const isVideo = type === "video";

  return (
    <Group
      justify="space-between"
      wrap="nowrap"
      className="rounded-xl! px-2.5! py-2! transition-colors! duration-200! ease-out! hover:bg-gray-50!"
    >
      <Group gap={12} wrap="nowrap" className="min-w-0!">
        <Box
          className={`flex! h-8! w-8! shrink-0! items-center! justify-center! rounded-lg! ${
            isVideo
              ? "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!"
              : "bg-hongbao-gold-50! text-hongbao-gold-700! dark:text-night-gold!"
          }`}
        >
          {isVideo ? (
            <VideoIcon size={15} weight="fill" />
          ) : (
            <SealQuestionIcon size={15} weight="fill" />
          )}
        </Box>
        <Text size="sm" fw={500} c="gray.8" lineClamp={2}>
          {title}
        </Text>
      </Group>
      <Badge
        size="xs"
        variant="light"
        radius="sm"
        color={isVideo ? "hongbao-red" : "hongbao-gold"}
        className="shrink-0!"
      >
        {isVideo ? t("video") : t("quiz")}
      </Badge>
    </Group>
  );
};

export default CurriculumRow;
