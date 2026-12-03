"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Playback rates the speed chip cycles through (spoken word is often 1.25-1.5x). */
export const PLAYBACK_RATES = [1, 1.25, 1.5, 2, 0.75] as const;

/**
 * Playback state + controls for a hidden `<audio>` element driven by
 * `AudioPlayerCard`. Attach `audioRef` to the element; `onPlay` fires on
 * every play (used by callers for extra side effects).
 */
const useAudioPlayer = (options?: { onPlay?: () => void }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const onPlayRef = useRef(options?.onPlay);
  useEffect(() => {
    onPlayRef.current = options?.onPlay;
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateIndex, setRateIndex] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => {
      setIsPlaying(true);
      onPlayRef.current?.();
    };
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onPause);
    // Metadata may already be loaded before the listeners attach.
    if (audio.readyState >= 1) onMeta();
    if (!audio.paused) onPlay();

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onPause);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => {});
    else audio.pause();
  }, []);

  const seek = useCallback((value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }, []);

  const skip = useCallback(
    (delta: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      seek(Math.min(Math.max(audio.currentTime + delta, 0), duration || 0));
    },
    [duration, seek],
  );

  const cycleRate = useCallback(() => {
    setRateIndex((i) => {
      const next = (i + 1) % PLAYBACK_RATES.length;
      if (audioRef.current) audioRef.current.playbackRate = PLAYBACK_RATES[next];
      return next;
    });
  }, []);

  return {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    rate: PLAYBACK_RATES[rateIndex],
    togglePlay,
    seek,
    skip,
    cycleRate,
  };
};

export default useAudioPlayer;
