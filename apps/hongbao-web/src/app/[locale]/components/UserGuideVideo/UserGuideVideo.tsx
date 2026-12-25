"use client";

import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils/cn";
import { Carousel } from "@mantine/carousel";
import "@mantine/carousel/styles.css";
import {
  ActionIcon,
  Box,
  Container,
  Group,
  Space,
  UnstyledButton,
} from "@mantine/core";
import {
  IconArrowNarrowLeft,
  IconArrowNarrowRight,
  IconArrowRight,
} from "@tabler/icons-react";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/components/UserGuideVideo/useContainer";

// Bare arrows: no circle, border or background, just the icon.
const NAV_BUTTON_CLASS =
  "border-0! bg-transparent! text-gray-700! transition-colors! hover:bg-transparent! hover:text-hongbao-red-600! dark:hover:text-night-red! disabled:bg-transparent! disabled:opacity-30!";

/**
 * Plays the videos flagged "Show on home page" in Dashboard > General >
 * How It Works Videos, as a full-width centered carousel: the focused video
 * is full size and playable, its neighbours are smaller and faded, and the
 * track fades out at both edges. Clicking a side video brings it into
 * focus. Renders nothing until a video is flagged.
 */
const UserGuideVideo = () => {
  const t = useTranslations("Home.UserGuideVideo");
  const {
    videos,
    activeIndex,
    activeVideo,
    loop,
    canScrollPrev,
    canScrollNext,
    getEmblaApi,
    onSlideChange,
    scrollTo,
    scrollPrev,
    scrollNext,
    registerPlayer,
  } = useContainer();

  // Nothing to show until a video is flagged for the home page.
  if (videos.length === 0) return null;

  return (
    <Box>
      <Container size={"xl"} px={{ base: 16, sm: 24 }}>
        <SectionTitle
          eyebrow={t("eyebrow")}
          // the focused video brings its own title/description
          title={activeVideo?.title || t("title")}
          subtitle={activeVideo?.description || t("subtitle")}
          align="center"
        />
        <Space h={40} />
      </Container>

      <Box className="mx-auto! max-w-[1600px]!">
        <Carousel
          getEmblaApi={getEmblaApi}
          onSlideChange={onSlideChange}
          withControls={false}
          withIndicators={false}
          slideSize={{ base: "86%", sm: "66%", lg: "52%" }}
          slideGap={0}
          emblaOptions={{
            align: "center",
            loop,
            containScroll: false,
            // a slightly slower glide than embla's default (25)
            duration: 32,
          }}
          classNames={{
            // Side videos fade into the page instead of being cut off at
            // the edge. On phones they only peek in, so the screen edge
            // is enough.
            viewport:
              "sm:[mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]",
          }}
        >
          {videos.map((video, i) => {
            const isActive = i === activeIndex;
            return (
              <Carousel.Slide key={video.id}>
                {/* scale and opacity are set per frame by the scroll tween */}
                <Box
                  data-tween
                  className="relative! px-2! sm:px-3! will-change-transform!"
                >
                  <MediaPlayer
                    ref={registerPlayer(video.id)}
                    title={video.title}
                    src={video.url}
                    viewType="video"
                    playsInline
                    preload="metadata"
                    className={cn(
                      "aspect-video! w-full! overflow-hidden! rounded-[28px]! border-0! [--video-border:none]!",
                      // Side videos show only their frame. The layout stays
                      // mounted and is hidden with CSS: mounting and
                      // unmounting it while sliding crashes vidstack
                      // ("Cannot read properties of null (reading 'setAttribute')").
                      !isActive && "[&_.vds-video-layout]:invisible!",
                    )}
                  >
                    <MediaProvider />
                    <DefaultVideoLayout icons={defaultLayoutIcons} />
                  </MediaPlayer>

                  {/* blocks the player on side slides; a click focuses it */}
                  {!isActive && (
                    <button
                      type="button"
                      aria-label={video.title}
                      onClick={() => scrollTo(i)}
                      className="absolute! inset-0! z-10! cursor-pointer! rounded-[28px]! bg-transparent!"
                    />
                  )}
                </Box>
              </Carousel.Slide>
            );
          })}
        </Carousel>

        {/* arrows and dots sit below the track, never over a video */}
        {videos.length > 1 && (
          <Group justify="center" gap={20} mt={28}>
            <ActionIcon
              variant="transparent"
              radius="xl"
              size={44}
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              aria-label={t("previous_video")}
              className={NAV_BUTTON_CLASS}
            >
              <IconArrowNarrowLeft size={28} stroke={1.5} />
            </ActionIcon>

            <Group gap={6}>
              {videos.map((video, i) => (
                <UnstyledButton
                  key={video.id}
                  onClick={() => scrollTo(i)}
                  aria-label={t("go_to_video", { number: i + 1 })}
                  aria-current={i === activeIndex}
                  className={cn(
                    "h-2! rounded-full! transition-all! duration-300!",
                    i === activeIndex
                      ? "w-7! bg-hongbao-red-600! dark:bg-night-red!"
                      : "w-2! bg-gray-300! hover:bg-gray-400!",
                  )}
                />
              ))}
            </Group>

            <ActionIcon
              variant="transparent"
              radius="xl"
              size={44}
              onClick={scrollNext}
              disabled={!canScrollNext}
              aria-label={t("next_video")}
              className={NAV_BUTTON_CLASS}
            >
              <IconArrowNarrowRight size={28} stroke={1.5} />
            </ActionIcon>
          </Group>
        )}
      </Box>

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
  );
};

export default UserGuideVideo;
