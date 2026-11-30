import * as React from "react";

/** A statement card above a "true" (picked) and a "false" button. Accent = currentColor. */
const TrueFalseIllustration = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 160 100"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* statement */}
    <rect x={22} y={10} width={116} height={34} rx={10} fill="var(--hb-surface)" />
    <rect
      x={22}
      y={10}
      width={116}
      height={34}
      rx={10}
      stroke="currentColor"
      strokeOpacity={0.25}
      strokeWidth={2}
    />
    <rect x={34} y={20} width={72} height={6} rx={3} fill="currentColor" fillOpacity={0.55} />
    <rect x={34} y={31} width={48} height={5} rx={2.5} fill="currentColor" fillOpacity={0.2} />

    {/* true - picked */}
    <rect x={22} y={54} width={54} height={36} rx={10} fill="currentColor" />
    <path
      d="M38 72l7 7 14-15"
      stroke="var(--hb-surface)"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* false */}
    <rect x={84} y={54} width={54} height={36} rx={10} fill="var(--hb-surface)" />
    <rect
      x={84}
      y={54}
      width={54}
      height={36}
      rx={10}
      stroke="currentColor"
      strokeOpacity={0.3}
      strokeWidth={2}
    />
    <path
      d="M103 64l16 16M119 64l-16 16"
      stroke="currentColor"
      strokeOpacity={0.45}
      strokeWidth={5}
      strokeLinecap="round"
    />
  </svg>
);

export default TrueFalseIllustration;
