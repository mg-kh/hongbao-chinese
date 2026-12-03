import useAudioPlayer from "@/hooks/useAudioPlayer";
import { useEffect, useState } from "react";

/**
 * Starts the part's listening audio as soon as the part opens - "Start test"
 * (or "Next part") is the user gesture browsers need for autoplay. If the
 * browser still refuses (e.g. Safari's stricter policy), `isAutoplayBlocked`
 * lets the UI ask for a tap instead of failing silently.
 *
 * The parent remounts this per part (`key={part.id}`), so each part's audio
 * starts fresh. Playback is driven by the shared `AudioPlayerCard`; there is
 * no speed control, so every candidate hears the audio at normal speed.
 */
const useContainer = (audioUrl: string | null) => {
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);
  const { audioRef, ...player } =
    useAudioPlayer({ onPlay: () => setIsAutoplayBlocked(false) });

  useEffect(() => {
    const audio = audioRef.current;
    if (!audioUrl || !audio) return;

    let cancelled = false;
    audio.play().catch((err: unknown) => {
      // AbortError just means we unmounted / moved on before it started.
      if (
        cancelled ||
        (err instanceof DOMException && err.name === "AbortError")
      )
        return;
      setIsAutoplayBlocked(true);
    });

    return () => {
      cancelled = true;
      // Don't let the previous part's audio keep playing over the next one.
      audio.pause();
    };
  }, [audioUrl, audioRef]);

  const playAudio = () => {
    audioRef.current
      ?.play()
      .then(() => setIsAutoplayBlocked(false))
      .catch(() => setIsAutoplayBlocked(true));
  };

  return {
    audioRef,
    player,
    isAutoplayBlocked,
    playAudio,
  };
};

export default useContainer;
