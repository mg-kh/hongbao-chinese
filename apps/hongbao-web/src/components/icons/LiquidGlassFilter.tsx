import React from "react";

interface Props {
  id: string;
  /** Displacement map (data URL) sized to the surface. */
  href: string;
  width: number;
  height: number;
  /** Max pixel shift at the very edge. */
  scale: number;
}

/** SVG filter used by `backdrop-filter: url(#id)` to refract the backdrop. */
const LiquidGlassFilter: React.FC<Props> = ({
  id,
  href,
  width,
  height,
  scale,
}) => (
  <svg
    aria-hidden
    width="0"
    height="0"
    className="absolute! pointer-events-none!"
  >
    <filter
      id={id}
      x="0"
      y="0"
      width={width}
      height={height}
      filterUnits="userSpaceOnUse"
      primitiveUnits="userSpaceOnUse"
      colorInterpolationFilters="sRGB"
    >
      <feImage
        href={href}
        x="0"
        y="0"
        width={width}
        height={height}
        preserveAspectRatio="none"
        result="map"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="map"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>
);

export default LiquidGlassFilter;
