"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Largest on-screen scale at 100% - keeps nodes at a comfortable size. */
const MAX_FIT = 0.8;
/** Smallest scale at 100%; below this text gets hard to read, so it scrolls. */
const MIN_FIT = 0.5;

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 2;
const STEP = 0.25;

/**
 * Zoom level for the connection map plus the scroll container it lives in.
 * 100% fits the drawing's width (`contentW`, in viewBox units) into the
 * container - a tall tree scrolls - - capped so a small map is not blown up. Zooming keeps the point at the middle of the view where it was, so the
 * map grows around what the user is looking at instead of the top-left.
 */
const useZoom = (contentW: number, contentH: number) => {
  const [zoom, setZoom] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  // middle of the view as a fraction of the content, taken before a change
  const anchor = useRef<{ x: number; y: number } | null>(null);

  // available space, tracked so 100% keeps fitting as the layout resizes
  const [boxW, setBoxW] = useState(0);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setBoxW(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = boxW && contentW ? Math.min(MAX_FIT, boxW / contentW) : MAX_FIT;
  const scale = Math.max(MIN_FIT, fit) * zoom;

  const change = (next: number) => {
    const el = scrollRef.current;
    if (el && el.scrollWidth && el.scrollHeight)
      anchor.current = {
        x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
        y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
      };
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next)));
  };

  // a new drawing opens on the main card: at the left, centred vertically
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [contentW, contentH, boxW]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    const a = anchor.current;
    if (!el || !a) return;
    el.scrollLeft = a.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = a.y * el.scrollHeight - el.clientHeight / 2;
    anchor.current = null;
  }, [zoom]);

  return {
    zoom,
    /** On-screen px per viewBox unit. */
    scale,
    scrollRef,
    zoomIn: () => change(zoom + STEP),
    zoomOut: () => change(zoom - STEP),
    resetZoom: () => change(1),
    canZoomIn: zoom < MAX_ZOOM,
    canZoomOut: zoom > MIN_ZOOM,
  };
};

export default useZoom;
