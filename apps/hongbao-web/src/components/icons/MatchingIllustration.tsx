import * as React from "react";

/** Three statement rows, each with a row of A–D boxes and one picked. Accent = currentColor. */
const rows = [
  { y: 12, picked: 1 },
  { y: 40, picked: 3 },
  { y: 68, picked: 0 },
];

const MatchingIllustration = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 160 100"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {rows.map(({ y, picked }) => (
      <g key={y}>
        {/* statement */}
        <rect x={10} y={y} width={62} height={20} rx={6} fill="var(--hb-surface)" />
        <rect
          x={10}
          y={y}
          width={62}
          height={20}
          rx={6}
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth={2}
        />
        <rect x={18} y={y + 7} width={38} height={6} rx={3} fill="currentColor" fillOpacity={0.45} />

        {/* A–D boxes */}
        {[0, 1, 2, 3].map((i) => {
          const x = 82 + i * 18;
          return i === picked ? (
            <rect key={i} x={x} y={y + 3} width={14} height={14} rx={4} fill="currentColor" />
          ) : (
            <rect
              key={i}
              x={x}
              y={y + 3}
              width={14}
              height={14}
              rx={4}
              fill="var(--hb-surface)"
              stroke="currentColor"
              strokeOpacity={0.3}
              strokeWidth={2}
            />
          );
        })}
      </g>
    ))}
  </svg>
);

export default MatchingIllustration;
