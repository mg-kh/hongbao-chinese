"use client";

import { TReelFeedEpisode } from "@/types/reel.type";
import { cn } from "@/utils/cn";
import { formatCompactAmount } from "@/utils/formatCompactAmount";
import { formatDuration } from "@/utils/formatDuration";
import { playableVideoSrc } from "@/utils/youtube";
import { Loader } from "@mantine/core";
import {
  ClockIcon,
  EyeIcon,
  PlayIcon,
  PlaylistIcon,
  ShareFatIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
  WarningCircleIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import { useTranslations } from "next-intl";
import { memo } from "react";
import RailButton from "@/app/[locale]/reels/components/ReelSlide/components/RailButton/RailButton";
import useContainer from "@/app/[locale]/reels/components/ReelSlide/useContainer";

interface Props {
  episode: TReelFeedEpisode;
  isActive: boolean;
  /** Attach the video source (the active slide and its neighbours). */
  shouldLoad: boolean;
  inSeries: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onProgress: (episodeId: string, seconds: number) => void;
  /** Only for the active slide, so the others keep the same props. */
  onEnded?: () => void;
  onOpenEpisodes: (episode: TReelFeedEpisode) => void;
  onWatchSeries: (episode: TReelFeedEpisode) => void;
  onShare: (episode: TReelFeedEpisode) => void;
}

const ReelSlide: React.FC<Props> = ({
  episode,
  isActive,
  shouldLoad,
  inSeries,
  muted,
  onToggleMute,
  onProgress,
  onEnded,
  onOpenEpisodes,
  onWatchSeries,
  onShare,
}) => {
  const t = useTranslations("Reels");
  const {
    playerRef,
    isYouTube,
    youtubeUrl,
    poster,
    isPaused,
    isBuffering,
    hasPlayed,
    hasError,
    progress,
    currentTime,
    duration,
    isLandscape,
    togglePlay,
    seekTo,
    playerEvents,
  } = useContainer({ episode, isActive, shouldLoad, onProgress });
  const { season } = episode;
  const reel = season.reel;
  const showPaused = isActive && isPaused && !isBuffering && !hasError;
  const totalTime = formatDuration(duration);

  return (
    <section
      className="relative flex h-full w-full snap-start snap-always items-center justify-center px-2 py-2 sm:py-4 lg:py-6"
      aria-label={`${reel.title} · ${episode.title}`}
    >
      {/* the card: fills the phone screen, a 9:16 frame on larger screens */}
      <div
        className={cn(
          "relative h-full w-full sm:aspect-[9/16] sm:w-auto sm:max-w-full",
          "transition-[transform,opacity] duration-300 ease-out",
          !isActive && "lg:scale-[0.97] lg:opacity-70",
        )}
      >
        <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#3d0f0f] via-[#2a0a0a] to-[#1a0d07] ring-1 ring-hongbao-gold-300/30">
          {/* uploaded files and YouTube links play through the same player */}
          {shouldLoad && (
            <MediaPlayer
              ref={playerRef}
              src={playableVideoSrc(episode.videoUrl)}
              title={episode.title}
              viewType="video"
              muted={muted}
              loop={!inSeries}
              playsInline
              preload={isActive ? "auto" : "metadata"}
              onEnded={onEnded}
              {...playerEvents}
              className={cn(
                // keeps YouTube's click blocker (z-index 1) inside the player,
                // so the tap-to-pause button and seek bar above stay clickable
                "isolate aspect-auto! h-full! w-full! bg-transparent!",
                "[&_video]:h-full! [&_video]:w-full!",
                isLandscape
                  ? "[&_video]:object-contain!"
                  : "[&_video]:object-cover!",
              )}
            >
              <MediaProvider />
            </MediaPlayer>
          )}

          {/* poster until the first frame plays; YouTube's own thumbnail is
              landscape, so it sits on a blurred fill of itself */}
          {poster && !hasPlayed && (
            <div className="pointer-events-none absolute inset-0">
              {isYouTube && !episode.thumbnailUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={poster}
                    alt=""
                    className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-2xl"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={poster}
                    alt=""
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={poster}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          )}

          {/* dims the video while paused, so the play button reads */}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-[#1a0707]/30 transition-opacity duration-300",
              showPaused && hasPlayed ? "opacity-100" : "opacity-0",
            )}
          />

          {/* tap anywhere on the video to pause / play */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPaused ? t("play") : t("pause")}
            className="absolute inset-0 flex items-center justify-center"
          >
            {isActive && isBuffering && !isPaused && !hasError && (
              <Loader color="hongbao-gold.3" size="md" />
            )}
            {showPaused && (
              <span className="hb-reel-pop flex h-20 w-20 items-center justify-center rounded-full bg-hongbao-red-500/90 text-white shadow-[0_0_0_8px_rgba(255,208,77,0.28),0_18px_40px_-12px_rgba(140,21,21,0.9)] backdrop-blur-sm">
                <PlayIcon size={36} weight="fill" className="translate-x-0.5" />
              </span>
            )}
          </button>

          {/* can't play here, e.g. a YouTube video with embedding off */}
          {hasError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#2a0a0a]/80 px-8 text-center text-white">
              <WarningCircleIcon size={40} className="text-hongbao-gold-300" />
              <p className="m-0 text-sm font-semibold">{t("video_error")}</p>
              {youtubeUrl && (
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full bg-hongbao-gold-300 px-4 py-2 text-sm font-extrabold text-hongbao-red-800 no-underline"
                >
                  <YoutubeLogoIcon size={18} weight="fill" />
                  {t("watch_on_youtube")}
                </a>
              )}
            </div>
          )}

          {/* tap-to-unmute hint until sound is turned on */}
          {isActive && muted && !hasError && (
            <button
              type="button"
              onClick={onToggleMute}
              className={cn(
                "absolute left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#2a0a0a]/55 px-4 py-2 text-sm font-semibold text-white ring-1 ring-hongbao-gold-300/40 backdrop-blur-md",
                // the feed's category chips sit along the top edge
                inSeries ? "top-3" : "top-16",
              )}
            >
              <SpeakerSlashIcon
                size={16}
                weight="fill"
                className="text-hongbao-gold-300"
              />
              {t("tap_to_unmute")}
            </button>
          )}

          {/* caption: the episode, its views and length */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1a0707]/90 via-[#2a0a0a]/40 to-transparent px-4 pb-7 pr-20 pt-24 lg:px-5">
            <div className="flex flex-col gap-2 text-white">
              <p className="m-0 line-clamp-2 text-base font-bold leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
                {episode.title}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85">
                <span className="flex items-center gap-1">
                  <EyeIcon size={14} />
                  {t("views", {
                    count: episode.viewCount,
                    formatted: formatCompactAmount(episode.viewCount),
                  })}
                </span>
                {totalTime && (
                  <span className="flex items-center gap-1 tabular-nums">
                    <ClockIcon size={14} />
                    {totalTime}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* elapsed / total, while paused */}
          {showPaused && hasPlayed && totalTime && (
            <span className="pointer-events-none absolute bottom-3 right-4 rounded-full bg-[#1a0707]/60 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
              {formatDuration(currentTime) ?? "0:00"} / {totalTime}
            </span>
          )}

          {/* progress / seek bar */}
          <div
            role="slider"
            aria-label={t("seek")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            tabIndex={-1}
            onPointerDown={seekTo}
            className="group/seek absolute inset-x-0 bottom-0 flex h-5 cursor-pointer items-end"
          >
            <div
              className={cn(
                "relative w-full bg-white/20 transition-[height] duration-200 group-hover/seek:h-[6px]",
                showPaused ? "h-[5px]" : "h-[3px]",
              )}
            >
              <div
                className="relative h-full rounded-r-full bg-gradient-to-r from-hongbao-gold-300 to-hongbao-red-500"
                style={{ width: `${progress * 100}%` }}
              >
                <span
                  className={cn(
                    "absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-hongbao-gold-200 shadow-[0_0_0_3px_rgba(217,30,38,0.45)] transition-opacity",
                    showPaused
                      ? "opacity-100"
                      : "opacity-0 group-hover/seek:opacity-100",
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        {/* action rail: over the video below lg, beside the card from lg */}
        <div className="absolute bottom-24 right-3 flex flex-col items-center gap-4 lg:bottom-2 lg:left-full lg:right-auto lg:ml-6">
          <button
            type="button"
            onClick={() => onWatchSeries(episode)}
            aria-label={t("watch_series")}
            className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-hongbao-red-500 to-hongbao-red-700 ring-2 ring-hongbao-gold-300 transition-transform duration-200 active:scale-90 lg:hover:-translate-y-0.5"
          >
            <span className="absolute inset-0 overflow-hidden rounded-full">
              {reel.coverImage || poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={reel.coverImage ?? poster}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  lang="zh"
                  className="flex h-full w-full items-center justify-center text-lg font-extrabold text-hongbao-gold-200"
                >
                  福
                </span>
              )}
            </span>
          </button>
          <RailButton label={t("episodes")} onClick={() => onOpenEpisodes(episode)}>
            <PlaylistIcon size={22} weight="bold" />
          </RailButton>
          <RailButton label={t("share")} onClick={() => onShare(episode)}>
            <ShareFatIcon size={22} weight="fill" />
          </RailButton>
          <RailButton
            label={muted ? t("unmute") : t("mute")}
            onClick={onToggleMute}
            active={!muted}
          >
            {muted ? (
              <SpeakerSlashIcon size={22} weight="fill" />
            ) : (
              <SpeakerHighIcon size={22} weight="fill" />
            )}
          </RailButton>
        </div>
      </div>
    </section>
  );
};

// Every loaded video stays mounted: without memo, each swipe re-renders all.
export default memo(ReelSlide);
