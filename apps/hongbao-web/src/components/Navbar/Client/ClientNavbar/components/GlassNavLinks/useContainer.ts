"use client";

import { useActiveRoute } from "@/hooks/useActiveRoute";
import { supportsBackdropRefraction } from "@/utils/liquidGlassMap";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type Lens = { x: number; width: number; visible: boolean };

/**
 * Drives the liquid lens behind the nav links: it rests on the active route,
 * flows to whichever link is hovered / focused, and squishes like a droplet
 * while it travels.
 */
const useContainer = (matches: readonly (string | readonly string[])[]) => {
  const isActiveRoute = useActiveRoute();
  const activeIndex = matches.findIndex((m) => isActiveRoute(m));

  const navRef = useRef<HTMLElement | null>(null);
  const lensRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const lastX = useRef<number | null>(null);

  const filterId = `hb-lens-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [lens, setLens] = useState<Lens>({ x: 0, width: 0, visible: false });
  const [ready, setReady] = useState(false);
  const [canRefract, setCanRefract] = useState(false);

  const targetIndex = hoverIndex ?? (activeIndex >= 0 ? activeIndex : null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanRefract(supportsBackdropRefraction());
  }, []);

  const measure = useCallback(() => {
    const nav = navRef.current;
    const item = targetIndex !== null ? itemRefs.current[targetIndex] : null;
    if (!nav || !item) {
      setLens((prev) => ({ ...prev, visible: false }));
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    setLens({ x: rect.left - navRect.left, width: rect.width, visible: true });
  }, [targetIndex]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  // Enable transitions only after the first placement - no slide-in on load.
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(nav);
    return () => ro.disconnect();
  }, [measure]);

  // Droplet squish: stretch along the direction of travel, then settle.
  useEffect(() => {
    const el = lensRef.current;
    if (!el || !lens.visible) return;
    const prev = lastX.current;
    lastX.current = lens.x;
    if (prev === null || prev === lens.x || !ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { scale: "1 1" },
        { scale: "1.14 0.82", offset: 0.35 },
        { scale: "0.96 1.06", offset: 0.7 },
        { scale: "1 1" },
      ],
      { duration: 560, easing: "cubic-bezier(.3,.7,.4,1)" },
    );
  }, [lens.x, lens.visible, ready]);

  const setItemRef = (index: number) => (node: HTMLAnchorElement | null) => {
    itemRefs.current[index] = node;
  };

  return {
    navRef,
    lensRef,
    setItemRef,
    filterId,
    lens,
    ready,
    canRefract,
    activeIndex,
    onItemEnter: (index: number) => setHoverIndex(index),
    onLeave: () => setHoverIndex(null),
  };
};

export default useContainer;
