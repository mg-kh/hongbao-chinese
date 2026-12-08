"use client";

import LiquidGlassFilter from "@/components/icons/LiquidGlassFilter";
import useContainer from "@/components/LiquidGlass/useContainer";
import { cn } from "@/utils/cn";
import React from "react";

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  contentClassName?: string;
  /** Width (px) of the refracting rim. */
  bezel?: number;
  /** Max pixel shift of the refraction at the very edge. */
  refraction?: number;
  /** Corner radius for the refraction map; defaults to the computed style. */
  radius?: number;
}

/**
 * Liquid glass surface. Layers, back to front:
 *  - `__refract` frosted backdrop (blur + saturate); on Chromium it also
 *    bends the page near the rim through an SVG displacement map.
 *  - `__sheen`   specular rim, top glare and a pointer-following highlight.
 *  - `__content` the children.
 */
const LiquidGlass: React.FC<Props> = ({
  children,
  className,
  contentClassName,
  bezel = 20,
  refraction = 48,
  radius,
  style,
  ...rest
}) => {
  const { ref, filterId, map, handlePointerMove } = useContainer({
    bezel,
    radius,
  });

  return (
    <div
      ref={ref}
      className={cn("hb-liquid-glass", className)}
      data-refract={map ? "" : undefined}
      style={
        {
          ...style,
          "--hb-lg-filter": map ? `url(#${filterId})` : undefined,
        } as React.CSSProperties
      }
      onPointerMove={handlePointerMove}
      {...rest}
    >
      {map && (
        <LiquidGlassFilter
          id={filterId}
          href={map.href}
          width={map.width}
          height={map.height}
          scale={refraction}
        />
      )}
      <span aria-hidden className="hb-liquid-glass__refract" />
      <span aria-hidden className="hb-liquid-glass__sheen" />
      <div className={cn("hb-liquid-glass__content", contentClassName)}>
        {children}
      </div>
    </div>
  );
};

export default LiquidGlass;
