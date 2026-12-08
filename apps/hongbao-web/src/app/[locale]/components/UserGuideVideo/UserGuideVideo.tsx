"use client";

import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils/cn";
import {
  Box,
  Container,
  Group,
  Space,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { IconArrowRight, IconPlayerPlayFilled } from "@tabler/icons-react";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/components/UserGuideVideo/useContainer";

/**
 * Plays the videos flagged "Show on home page" in Dashboard > General >
 * How It Works Videos. With several, the list below the player switches
 * between them. Falls back to a poster until one is flagged.
 */
const UserGuideVideo = () => {
  const t = useTranslations("Home.UserGuideVideo");
  const { videos, isLoading, activeVideo, setSelectedId } = useContainer();

  return (
    <Box>
      <Container size={"xl"} px={{ base: 16, sm: 24 }}>
        <SectionTitle
          eyebrow={t("eyebrow")}
          // a video flagged for the home page brings its own title/description
          title={activeVideo?.title || t("title")}
          subtitle={activeVideo?.description || t("subtitle")}
          align="center"
        />
        <Space h={40} />

        <Box className="mx-auto! max-w-[860px]!">
          {activeVideo ? (
            <MediaPlayer
              // remount so switching videos resets the player state
              key={activeVideo.id}
              title={activeVideo.title}
              src={activeVideo.url}
              viewType="video"
              playsInline
              className="aspect-video! w-full! overflow-hidden! rounded-[28px]! shadow-xl!"
            >
              <MediaProvider />
              <DefaultVideoLayout icons={defaultLayoutIcons} />
            </MediaPlayer>
          ) : (
            <Box className="relative! aspect-video! rounded-[28px]! overflow-hidden! bg-gradient-to-br! from-hongbao-maroon-700! via-hongbao-red-600! to-hongbao-brown-700! shadow-xl!">
              <Box className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:22px_22px]" />

              <Box className="absolute! inset-0! flex! items-center! justify-center!">
                <Box className="flex! items-center! justify-center! w-20! h-20! sm:w-24! sm:h-24! rounded-full! bg-surface! shadow-2xl!">
                  <IconPlayerPlayFilled
                    size={34}
                    className="text-hongbao-red-600! dark:text-night-red! translate-x-[2px]!"
                  />
                </Box>
              </Box>

              {!isLoading && (
                <Box className="absolute! bottom-0! left-0! right-0! p-6! bg-gradient-to-t! from-black/60! to-transparent!">
                  <Text fw={700} c="white" size="lg">
                    {t("video_title")}
                  </Text>
                  <Text size="sm" c="#dee2e6">
                    {t("video_coming_soon")}
                  </Text>
                </Box>
              )}
            </Box>
          )}

          {videos.length > 1 && (
            <Group gap={10} justify="center" mt={20}>
              {videos.map((v, i) => {
                const isActive = v.id === activeVideo?.id;
                return (
                  <UnstyledButton
                    key={v.id}
                    onClick={() => setSelectedId(v.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "flex! items-center! gap-2! rounded-full! border! px-4! py-2! text-sm! transition-colors! duration-200!",
                      isActive
                        ? "border-hongbao-red-600! bg-hongbao-red-600! text-white!"
                        : "border-gray-300! text-gray-700! hover:border-hongbao-red-400! hover:text-hongbao-red-600!",
                    )}
                  >
                    <Text span size="xs" fw={700} className="opacity-70!">
                      {i + 1}
                    </Text>
                    <Text span size="sm" fw={600} lineClamp={1}>
                      {v.title}
                    </Text>
                  </UnstyledButton>
                );
              })}
            </Group>
          )}

          <Group justify="center" mt={24}>
            <Link
              href="/how-it-works"
              className="inline-flex! items-center! gap-1! text-sm! font-semibold! text-hongbao-red-600! no-underline! hover:text-hongbao-red-700! dark:text-night-red! transition-colors!"
            >
              {t("see_all_videos")}
              <IconArrowRight size={16} />
            </Link>
          </Group>
        </Box>
      </Container>
    </Box>
  );
};

export default UserGuideVideo;
