"use client";

import {
  buildDisplacementMap,
  supportsBackdropRefraction,
} from "@/utils/liquidGlassMap";
import React, { useEffect, useId, useRef, useState } from "react";

type MapState = { href: string; width: number; height: number };

interface Params {
  bezel: number;
  radius?: number;
}

/**
 * Builds the refraction map for a glass surface and tracks the pointer for
 * its moving specular highlight. The map is rebuilt once the surface settles
 * at a new size (debounced), so morphing transitions stay cheap.
 */
const useContainer = ({ bezel, radius }: Params) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const filterId = `hb-lg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [canRefract, setCanRefract] = useState(false);
  const [map, setMap] = useState<MapState | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanRefract(supportsBackdropRefraction());
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!canRefract || !el) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const rebuild = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const r =
        radius ?? (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
      const href = buildDisplacementMap(
        width,
        height,
        r,
        Math.min(bezel, height / 2),
      );
      if (href) setMap({ href, width, height });
    };

    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(rebuild, 120);
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      clearTimeout(timer);
    };
  }, [canRefract, bezel, radius]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--hb-mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--hb-my", `${e.clientY - rect.top}px`);
  };

  return { ref, filterId, map, handlePointerMove };
};

export default useContainer;
