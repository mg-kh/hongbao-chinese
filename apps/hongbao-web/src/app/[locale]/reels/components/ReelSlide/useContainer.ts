"use client";

import {
  youtubeThumbnail,
  youtubeVideoId,
  youtubeWatchUrl,
} from "@/utils/youtube";
import type {
  MediaPlayerInstance,
  MediaTimeUpdateEventDetail,
} from "@vidstack/react";
import { useEffect, useRef, useState } from "react";
import { TReelFeedEpisode } from "@/types/reel.type";

interface Props {
  episode: TReelFeedEpisode;
  isActive: boolean;
  shouldLoad: boolean;
  onProgress: (episodeId: string, seconds: number) => void;
}

const useContainer = ({ episode, isActive, shouldLoad, onProgress }: Props) => {
  const playerRef = useRef<MediaPlayerInstance>(null);
  const [isPaused, setIsPaused] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  // The poster stays over the player until the first frame plays.
  const [hasPlayed, setHasPlayed] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(episode.duration ?? 0);
  // Landscape files are letterboxed instead of cropped to fill the screen.
  const [isLandscape, setIsLandscape] = useState(false);

  const youtubeId = youtubeVideoId(episode.videoUrl);
  const poster =
    episode.thumbnailUrl ??
    episode.season.reel.coverImage ??
    (youtubeId ? youtubeThumbnail(youtubeId) : undefined);

  // Scrolled away: the next visit starts fresh.
  const [wasActive, setWasActive] = useState(isActive);
  if (wasActive !== isActive) {
    setWasActive(isActive);
    if (!isActive) {
      setProgress(0);
      setCurrentTime(0);
    }
  }
  // The player unmounts when far off screen; it reloads from the poster.
  const [wasLoaded, setWasLoaded] = useState(shouldLoad);
  if (wasLoaded !== shouldLoad) {
    setWasLoaded(shouldLoad);
    if (!shouldLoad) {
      setHasPlayed(false);
      setIsBuffering(false);
    }
  }

  const play = () => {
    playerRef.current?.play().catch(() => setIsPaused(true));
  };

  // Only the video on screen plays; one scrolled away restarts next time.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isActive) {
      player.play().catch(() => setIsPaused(true));
    } else {
      player.pause().catch(() => {});
      player.currentTime = 0;
    }
  }, [isActive, shouldLoad]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (player.paused) play();
    else player.pause().catch(() => {});
  };

  // Click or drag along the bar to jump within the video.
  const seekTo = (e: React.PointerEvent<HTMLDivElement>) => {
    const player = playerRef.current;
    const duration = player?.state.duration;
    if (!player || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(
      Math.max((e.clientX - rect.left) / rect.width, 0),
      1,
    );
    player.currentTime = ratio * duration;
    setProgress(ratio);
    setCurrentTime(ratio * duration);
  };

  return {
    playerRef,
    isYouTube: !!youtubeId,
    youtubeUrl: youtubeId ? youtubeWatchUrl(youtubeId) : null,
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
    playerEvents: {
      // A player that becomes ready after it scrolled into view starts then.
      onCanPlay: () => {
        setIsBuffering(false);
        if (isActive && playerRef.current?.paused) play();
      },
      onPlay: () => setIsPaused(false),
      onPause: () => setIsPaused(true),
      onWaiting: () => setIsBuffering(true),
      onPlaying: () => {
        setIsBuffering(false);
        setHasPlayed(true);
      },
      onTimeUpdate: ({ currentTime }: MediaTimeUpdateEventDetail) => {
        const duration = playerRef.current?.state.duration;
        if (duration) setProgress(currentTime / duration);
        setCurrentTime(currentTime);
        onProgress(episode.id, currentTime);
      },
      onLoadedMetadata: () => {
        const state = playerRef.current?.state;
        if (!state) return;
        setIsLandscape(state.mediaWidth > state.mediaHeight);
        if (state.duration) setDuration(state.duration);
      },
      // e.g. a YouTube video whose owner turned off embedding
      onError: () => setHasError(true),
    },
  };
};

export default useContainer;
