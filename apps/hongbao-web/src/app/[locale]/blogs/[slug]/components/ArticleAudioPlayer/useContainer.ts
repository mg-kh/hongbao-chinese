"use client";

import useAudioPlayer from "@/hooks/useAudioPlayer";
import { useCallback, useEffect, useRef, useState } from "react";

const useContainer = () => {
  const cardRef = useRef<HTMLDivElement>(null);

  // Whether the inline card has scrolled out of view - drives the mini player.
  const [cardOutOfView, setCardOutOfView] = useState(false);
  // Becomes true after the first play so the mini player never shows for
  // readers who never touched the audio.
  const [hasStarted, setHasStarted] = useState(false);
  // Closing the mini player pauses playback and keeps it hidden until the
  // next play.
  const [miniDismissed, setMiniDismissed] = useState(false);

  const player = useAudioPlayer({
    onPlay: () => {
      setHasStarted(true);
      setMiniDismissed(false);
    },
  });
  const { audioRef } = player;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) =>
      setCardOutOfView(!entry.isIntersecting),
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const dismissMini = useCallback(() => {
    audioRef.current?.pause();
    setMiniDismissed(true);
  }, [audioRef]);

  return {
    ...player,
    cardRef,
    hasStarted,
    showMiniPlayer: hasStarted && cardOutOfView && !miniDismissed,
    dismissMini,
  };
};

export default useContainer;
