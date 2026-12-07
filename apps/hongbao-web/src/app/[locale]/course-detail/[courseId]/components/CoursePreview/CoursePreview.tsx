import { TCourseVideos } from "@/hooks/global-data-fetching/useCourseDetail";
import { Box, Text } from "@mantine/core";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  video?: TCourseVideos;
  className?: string;
}

const CoursePreview: React.FC<Props> = ({ video, className = "" }) => {
  const t = useTranslations("CourseDetail.PageComponent");

  if (video) {
    return (
      <MediaPlayer
        title={video.title}
        src={video.url || ""}
        viewType="video"
        className={`aspect-video! w-full! overflow-hidden! ${className}`}
      >
        <MediaProvider />
        <DefaultVideoLayout icons={defaultLayoutIcons} />
      </MediaPlayer>
    );
  }

  return (
    <Box
      className={`relative! aspect-video! w-full! overflow-hidden! bg-gradient-to-br! from-hongbao-maroon-700! via-hongbao-red-600! to-hongbao-brown-700! ${className}`}
    >
      <Box className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:22px_22px]" />
      <Box className="absolute! inset-0! flex! flex-col! items-center! justify-center! gap-3!">
        <Box className="flex! h-14! w-14! items-center! justify-center! rounded-full! bg-white/15! ring-1! ring-white/30!">
          <IconPlayerPlayFilled
            size={22}
            className="translate-x-[2px]! text-white/70!"
          />
        </Box>
        <Text size="sm" fw={600} c="white" className="opacity-80!">
          {t("preview_coming_soon")}
        </Text>
      </Box>
    </Box>
  );
};

export default CoursePreview;
