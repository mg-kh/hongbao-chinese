"use client";

import {
  ActionIcon,
  Box,
  Paper,
  RingProgress,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  CheckCircleIcon,
  SealQuestionIcon,
  SidebarSimpleIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import type { TLessonStats } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/components/CourseNavigator/useContainer";

interface Props {
  lessons?: { id: string; title?: string }[];
  hasFinalAssessment: boolean;
  progress: { completed: number; total: number; percent: number };
  lessonStats: Record<string, TLessonStats>;
  activeLessonId?: string;
  onExpand: (lessonId?: string) => void;
}

/** Slim desktop rail shown while the course sidebar is collapsed: expand
 * button, overall progress ring, and one shortcut per lesson that reopens
 * the sidebar with that lesson expanded. */
const CollapsedRail: React.FC<Props> = ({
  lessons,
  hasFinalAssessment,
  progress,
  lessonStats,
  activeLessonId,
  onExpand,
}) => {
  const t = useTranslations("Learn.Navigator");

  return (
    <Paper
      w={68}
      withBorder
      bdrs={20}
      className="hidden! lg:flex! flex-col! items-center! shrink-0! sticky! top-21! h-[calc(100vh-6.25rem)]! overflow-hidden! border-gray-200! shadow-sm!"
    >
      {/* expand + overall progress, on the same gradient as the header */}
      <Stack
        gap={12}
        align="center"
        py={14}
        className="w-full! shrink-0! bg-gradient-to-br! from-hongbao-red-600! to-hongbao-maroon-700!"
      >
        <Tooltip label={t("show_course_menu")} position="right" withArrow>
          <ActionIcon
            variant="subtle"
            color="white"
            size={36}
            radius="md"
            onClick={() => onExpand()}
            aria-label={t("show_course_menu")}
            className="text-white! bg-white/10! hover:bg-white/20! transition-colors! duration-200!"
          >
            <SidebarSimpleIcon size={18} weight="bold" />
          </ActionIcon>
        </Tooltip>

        <Tooltip
          label={t("progress_complete", {
            completed: progress.completed,
            total: progress.total,
          })}
          position="right"
          withArrow
        >
          <RingProgress
            size={46}
            thickness={4}
            roundCaps
            rootColor="rgba(255,255,255,0.2)"
            sections={[{ value: progress.percent, color: "white" }]}
            label={
              <Text size="10px" fw={700} c="white" ta="center">
                {progress.percent}%
              </Text>
            }
          />
        </Tooltip>
      </Stack>

      {/* lesson shortcuts: click jumps into the expanded sidebar with that lesson open */}
      <Stack
        gap={8}
        align="center"
        py={12}
        className="w-full! flex-1! min-h-0! overflow-y-auto!"
      >
        {lessons?.map((lesson, index) => {
          const { isDone = false } = lessonStats[lesson.id] ?? {};
          const isActive = lesson.id === activeLessonId;

          return (
            <Tooltip
              key={lesson.id}
              label={lesson?.title}
              position="right"
              withArrow
              multiline
              maw={240}
            >
              <Box
                component="button"
                type="button"
                onClick={() => onExpand(lesson.id)}
                aria-label={lesson?.title}
                className={`flex! items-center! justify-center! shrink-0! w-9! h-9! rounded-xl! text-sm! font-bold! cursor-pointer! border-0! transition-all! duration-200! hover:scale-105! ${
                  isDone
                    ? "bg-green-100! text-green-600! dark:text-night-green!"
                    : isActive
                      ? "bg-gradient-to-br! from-hongbao-red-500! to-hongbao-maroon-600! text-white! shadow-sm! shadow-hongbao-red-500/30!"
                      : "bg-gray-100! text-gray-600! hover:bg-hongbao-red-50!"
                } ${isActive ? "ring-2! ring-hongbao-red-300! ring-offset-1!" : ""}`}
              >
                {isDone ? (
                  <CheckCircleIcon size={20} weight="fill" />
                ) : (
                  index + 1
                )}
              </Box>
            </Tooltip>
          );
        })}

        {hasFinalAssessment && (
          <Tooltip label={t("final_assessment")} position="right" withArrow>
            <Box
              component="button"
              type="button"
              onClick={() => onExpand()}
              aria-label={t("final_assessment")}
              className="flex! items-center! justify-center! shrink-0! w-9! h-9! rounded-xl! cursor-pointer! border-0! bg-hongbao-gold-100! text-hongbao-gold-700! transition-all! duration-200! hover:scale-105!"
            >
              <SealQuestionIcon size={18} weight="fill" />
            </Box>
          </Tooltip>
        )}
      </Stack>
    </Paper>
  );
};

export default CollapsedRail;
