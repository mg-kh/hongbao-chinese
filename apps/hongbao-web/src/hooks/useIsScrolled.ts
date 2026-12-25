"use client";

import { useCallback, useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

/**
 * Whether the page is scrolled more than `offset` px down. Re-renders only
 * when that flips, unlike Mantine's `useWindowScroll`, which re-renders on
 * every scroll event.
 */
const useIsScrolled = (offset: number) =>
  useSyncExternalStore(
    subscribe,
    useCallback(() => window.scrollY > offset, [offset]),
    () => false,
  );

export default useIsScrolled;
