"use client";

import { RefObject, useEffect, useRef } from "react";

/**
 * Drives the reading progress bar through `targetRef`, once per frame on
 * scroll. The bar's transform is written straight to the DOM (`barRef`)
 * instead of going through state, so scrolling never re-renders React.
 */
const useContainer = (targetRef: RefObject<HTMLElement | null>) => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = targetRef.current;
      const bar = barRef.current;
      if (!el || !bar) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const read = -rect.top + window.innerHeight * 0.2;
      const progress = total > 0 ? Math.min(Math.max(read / total, 0), 1) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetRef]);

  return { barRef };
};

export default useContainer;
