import { useEffect, useRef, useState } from "react";

type Slot = 0 | 1;
type Slots = [string | null, string | null];

/**
 * Double-buffering state for PdfFrame. A new URL loads into the idle slot
 * while the active one stays on screen; they swap only once it has loaded.
 * This hook owns (and revokes) every blob URL it is given.
 */
const useContainer = (url: string, onReady?: () => void) => {
  const [srcs, setSrcs] = useState<Slots>([null, null]);
  const [active, setActive] = useState<Slot>(0);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);

  // New URL: load it into the idle slot (replacing a still-loading one).
  if (url !== prevUrl) {
    setPrevUrl(url);
    const next: Slots = [...srcs];
    next[1 - active] = url;
    setSrcs(next);
  }

  // Revoke blob URLs once no slot shows them any more, and all on unmount.
  const owned = useRef(new Set<string>());
  useEffect(() => {
    const live = new Set(srcs.filter((s): s is string => !!s));
    owned.current.forEach((u) => {
      if (!live.has(u)) {
        URL.revokeObjectURL(u);
        owned.current.delete(u);
      }
    });
    live.forEach((u) => owned.current.add(u));
  }, [srcs]);
  useEffect(() => {
    const set = owned.current;
    return () => set.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const handleLoad = (slot: Slot) => {
    if (slot === active || !srcs[slot]) return;
    const next: Slots = [...srcs];
    next[active] = null;
    setSrcs(next);
    setActive(slot);
    onReady?.();
  };

  return { srcs, active, handleLoad };
};

export default useContainer;
