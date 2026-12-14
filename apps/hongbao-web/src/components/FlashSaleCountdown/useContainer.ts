import { useMounted } from "@mantine/hooks";
import { useEffect, useRef, useState } from "react";

const SECOND = 1000;

/** Time left until `target`, ticking every second; calls `onEnd` once at zero. */
const useContainer = (target: string, onEnd?: () => void) => {
  const targetMs = new Date(target).getTime();
  const [now, setNow] = useState(() => Date.now());
  const endedFor = useRef<number | null>(null);
  // The clock differs between server and browser: show digits after mount.
  const ready = useMounted();

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), SECOND);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, targetMs - now);

  useEffect(() => {
    if (remaining > 0 || endedFor.current === targetMs) return;
    endedFor.current = targetMs;
    onEnd?.();
  }, [remaining, targetMs, onEnd]);

  const totalSeconds = Math.floor(remaining / SECOND);
  return {
    ready,
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
};

export default useContainer;
