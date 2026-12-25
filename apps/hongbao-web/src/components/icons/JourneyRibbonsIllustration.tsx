import * as React from "react";

/**
 * Contour lines + bokeh sparks for the "Begin your journey" banner. The
 * contour cluster is drawn once for the top-left corner and rotated 180°
 * for the bottom-right one.
 */

const offsets = (n: number) =>
  Array.from({ length: n }, (_, i) => i - Math.floor(n / 2));

// fine topographic lines tucked into the corner
const contour = (i: number) =>
  `M -40 ${430 + i * 13} C 110 ${400 + i * 13}, ${190 + i * 5} ${500 + i * 8}, ${250 + i * 10} 700`;

const SPARKS = [
  { cx: 205, cy: 133, r: 2.5 },
  { cx: 352, cy: 108, r: 1.8 },
  { cx: 388, cy: 128, r: 2.2 },
  { cx: 248, cy: 85, r: 9, bokeh: true },
  { cx: 184, cy: 253, r: 3 },
  { cx: 290, cy: 215, r: 1.6 },
  { cx: 1170, cy: 214, r: 8, bokeh: true },
  { cx: 1250, cy: 70, r: 2.4 },
  { cx: 1102, cy: 130, r: 1.8 },
  { cx: 1355, cy: 386, r: 3 },
  { cx: 1285, cy: 548, r: 7, bokeh: true },
  { cx: 1138, cy: 516, r: 2.4 },
  { cx: 1398, cy: 500, r: 1.8 },
  { cx: 120, cy: 470, r: 2 },
  { cx: 1060, cy: 470, r: 1.6 },
  { cx: 470, cy: 590, r: 6, bokeh: true },
] as const;

const RibbonCluster = () => (
  <g>
    {offsets(18).map((t) => (
      <path
        key={`c${t}`}
        d={contour(t + 9)}
        stroke="#ff8a6a"
        strokeOpacity={0.09}
        strokeWidth={1}
      />
    ))}
  </g>
);

const JourneyRibbonsIllustration = (props: React.SVGProps<SVGSVGElement>) => {
  // per-instance ids: the banner renders this more than once (mobile layout)
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `jr-${uid}-${name}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1440 640"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <filter
          id={id("blur-sm")}
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
        >
          <feGaussianBlur stdDeviation={4} />
        </filter>
      </defs>

      <g>
        <RibbonCluster />
      </g>
      <g>
        <g transform="rotate(180 720 320)">
          <RibbonCluster />
        </g>
      </g>

      {SPARKS.map(({ cx, cy, r, ...rest }) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={"bokeh" in rest ? "#ff9a6b" : "#ffc9a0"}
          opacity={"bokeh" in rest ? 0.35 : 0.85}
          filter={"bokeh" in rest ? `url(#${id("blur-sm")})` : undefined}
        />
      ))}
    </svg>
  );
};

export default JourneyRibbonsIllustration;
