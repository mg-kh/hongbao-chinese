"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Playback rates the speed chip cycles through (spoken word is often 1.25-1.5x). */
export const PLAYBACK_RATES = [1, 1.25, 1.5, 2, 0.75] as const;

export const formatAudioTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const useContainer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateIndex, setRateIndex] = useState(0);
  // Whether the inline card has scrolled out of view - drives the mini player.
  const [cardOutOfView, setCardOutOfView] = useState(false);
  // Becomes true after the first play so the mini player never shows for
  // readers who never touched the audio.
  const [hasStarted, setHasStarted] = useState(false);
  // Closing the mini player pauses playback and keeps it hidden until the
  // next play.
  const [miniDismissed, setMiniDismissed] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => {
      setIsPlaying(true);
      setHasStarted(true);
      setMiniDismissed(false);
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

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onPause);
    };
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) =>
      setCardOutOfView(!entry.isIntersecting),
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play();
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

  const dismissMini = useCallback(() => {
    audioRef.current?.pause();
    setMiniDismissed(true);
  }, []);

  const cycleRate = useCallback(() => {
    setRateIndex((i) => {
      const next = (i + 1) % PLAYBACK_RATES.length;
      if (audioRef.current) audioRef.current.playbackRate = PLAYBACK_RATES[next];
      return next;
    });
  }, []);

  return {
    audioRef,
    cardRef,
    isPlaying,
    currentTime,
    duration,
    rate: PLAYBACK_RATES[rateIndex],
    hasStarted,
    showMiniPlayer: hasStarted && cardOutOfView && !miniDismissed,
    dismissMini,
    togglePlay,
    seek,
    skip,
    cycleRate,
  };
};

export default useContainer;
