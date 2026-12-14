import * as React from "react";

/**
 * Glowing silk ribbons + contour lines + bokeh sparks for the
 * "Begin your journey" banner. The ribbon cluster is drawn once for the
 * top-left corner and rotated 180° for the bottom-right one.
 *
 * Animation hooks (GSAP): [data-ribbon-group], [data-ribbon-sway],
 * [data-ribbon-line], [data-ribbon-glow], [data-ribbon-pulse], [data-spark].
 * Pulses are invisible until animated, so the static (reduced-motion)
 * picture is unchanged.
 */

const offsets = (n: number) =>
  Array.from({ length: n }, (_, i) => i - Math.floor(n / 2));

// main silk sweep: enters from the left edge, curls up out of the top
const silk = (t: number) =>
  `M -60 ${330 + t * 7} C 120 ${300 + t * 9}, ${200 + t * 4} ${170 + t * 6}, ${360 + t * 3} ${120 + t * 5} C ${500 + t * 2} ${75 + t * 4}, ${560 + t * 3} ${10 + t * 3}, ${640 + t * 5} -60`;

// thinner wisp above it
const wisp = (t: number) =>
  `M -60 ${190 + t * 6} C 80 ${175 + t * 6}, 180 ${110 + t * 4}, 300 ${62 + t * 4} S 430 -20, ${470 + t * 4} -60`;

// light pulses that travel along the silk: [path, core stroke width]
const PULSES = [
  [silk(0), 3],
  [silk(-3), 1.8],
  [silk(3), 1.8],
  [wisp(0), 1.8],
] as const;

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

const RibbonCluster = ({ id }: { id: (name: string) => string }) => (
  <g>
    {offsets(18).map((t) => (
      <path
        key={`c${t}`}
        d={contour(t + 9)}
        stroke="#ff8a6a"
        strokeOpacity={0.09}
        strokeWidth={1}
        data-ribbon-line
      />
    ))}

    <g data-ribbon-sway>
      {/* wisp */}
      <path
        d={wisp(0)}
        stroke={`url(#${id("silk")})`}
        strokeWidth={36}
        opacity={0.35}
        filter={`url(#${id("blur-lg")})`}
        data-ribbon-glow
      />
      {offsets(5).map((t) => (
        <path
          key={`w${t}`}
          d={wisp(t)}
          stroke={`url(#${id("silk")})`}
          strokeWidth={t === 0 ? 1.6 : 0.8}
          opacity={0.55 - Math.abs(t) * 0.1}
          data-ribbon-line
        />
      ))}

      {/* main silk: wide haze, soft body, bright core strands */}
      <path
        d={silk(0)}
        stroke={`url(#${id("silk")})`}
        strokeWidth={90}
        opacity={0.5}
        filter={`url(#${id("blur-lg")})`}
        data-ribbon-glow
      />
      <path
        d={silk(0)}
        stroke={`url(#${id("silk")})`}
        strokeWidth={20}
        opacity={0.75}
        filter={`url(#${id("blur-md")})`}
        data-ribbon-glow
      />
      {offsets(9).map((t) => (
        <path
          key={`s${t}`}
          d={silk(t)}
          stroke={`url(#${id(t === 0 ? "core" : "silk")})`}
          strokeWidth={t === 0 ? 2.4 : 1}
          opacity={1 - Math.abs(t) * 0.17}
          data-ribbon-line
        />
      ))}

      {/* travelling light: soft halo + bright core, drawn as a short segment */}
      {PULSES.map(([d, width], i) => (
        <g key={`p${i}`} data-ribbon-pulse>
          <path
            d={d}
            stroke={`url(#${id("core")})`}
            strokeWidth={width * 4}
            opacity={0}
            filter={`url(#${id("blur-sm")})`}
          />
          <path
            d={d}
            stroke={`url(#${id("core")})`}
            strokeWidth={width}
            opacity={0}
          />
        </g>
      ))}
    </g>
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
        <linearGradient
          id={id("silk")}
          gradientUnits="userSpaceOnUse"
          x1={-60}
          y1={330}
          x2={640}
          y2={-60}
        >
          <stop offset="0" stopColor="#ff2d6a" stopOpacity={0} />
          <stop offset="0.22" stopColor="#ff2d6a" />
          <stop offset="0.55" stopColor="#ff7a2f" />
          <stop offset="0.82" stopColor="#ffc46b" />
          <stop offset="1" stopColor="#ffc46b" stopOpacity={0} />
        </linearGradient>
        <linearGradient
          id={id("core")}
          gradientUnits="userSpaceOnUse"
          x1={-60}
          y1={330}
          x2={640}
          y2={-60}
        >
          <stop offset="0" stopColor="#ffd9b0" stopOpacity={0} />
          <stop offset="0.35" stopColor="#ffb38a" />
          <stop offset="0.65" stopColor="#fff1dc" />
          <stop offset="1" stopColor="#fff1dc" stopOpacity={0} />
        </linearGradient>
        <filter id={id("blur-lg")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={26} />
        </filter>
        <filter id={id("blur-md")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={7} />
        </filter>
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

      <g data-ribbon-group="top-left">
        <RibbonCluster id={id} />
      </g>
      <g data-ribbon-group="bottom-right">
        <g transform="rotate(180 720 320)">
          <RibbonCluster id={id} />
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
          data-spark
        />
      ))}
    </svg>
  );
};

export default JourneyRibbonsIllustration;
