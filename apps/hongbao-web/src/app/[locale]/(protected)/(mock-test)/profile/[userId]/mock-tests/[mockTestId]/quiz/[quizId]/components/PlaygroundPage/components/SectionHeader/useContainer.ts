import { useEffect, useRef, useState } from "react";

/**
 * Starts the part's listening audio as soon as the part opens - "Start test"
 * (or "Next part") is the user gesture browsers need for autoplay. If the
 * browser still refuses (e.g. Safari's stricter policy), `isAutoplayBlocked`
 * lets the UI ask for a tap instead of failing silently.
 *
 * The parent remounts this per part (`key={part.id}`), so each part's audio
 * starts fresh.
 */
const useContainer = (audioUrl: string | null) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);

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
  }, [audioUrl]);

  const playAudio = () => {
    audioRef.current
      ?.play()
      .then(() => setIsAutoplayBlocked(false))
      .catch(() => setIsAutoplayBlocked(true));
  };

  return {
    audioRef,
    isAutoplayBlocked,
    playAudio,
    onAudioPlay: () => setIsAutoplayBlocked(false),
  };
};

export default useContainer;
