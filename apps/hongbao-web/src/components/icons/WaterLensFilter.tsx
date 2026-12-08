import React from "react";

interface Props {
  id: string;
}

/**
 * Size-independent "watery" lens: low-frequency turbulence drives a small
 * displacement, so whatever sits behind wobbles like it is seen through a
 * droplet. Used by `backdrop-filter: url(#id)`.
 */
const WaterLensFilter: React.FC<Props> = ({ id }) => (
  <svg
    aria-hidden
    width="0"
    height="0"
    className="absolute! pointer-events-none!"
  >
    <filter id={id} colorInterpolationFilters="sRGB">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.012 0.04"
        numOctaves="2"
        seed="7"
        result="noise"
      />
      <feGaussianBlur in="noise" stdDeviation="1.5" result="soft" />
      <feDisplacementMap
        in="SourceGraphic"
        in2="soft"
        scale="10"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>
);

export default WaterLensFilter;
