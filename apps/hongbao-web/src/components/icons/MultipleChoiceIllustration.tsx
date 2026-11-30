import * as React from "react";

/** Question sheet with four options, the second one picked. Accent = currentColor. */
const MultipleChoiceIllustration = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 160 100"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* sheet */}
    <rect x={34} y={8} width={92} height={84} rx={10} fill="var(--hb-surface)" />
    <rect
      x={34}
      y={8}
      width={92}
      height={84}
      rx={10}
      stroke="currentColor"
      strokeOpacity={0.25}
      strokeWidth={2}
    />
    {/* question */}
    <rect x={46} y={18} width={52} height={6} rx={3} fill="currentColor" fillOpacity={0.55} />

    {/* option A */}
    <circle cx={51} cy={38} r={5} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
    <rect x={62} y={35} width={46} height={6} rx={3} fill="currentColor" fillOpacity={0.18} />

    {/* option B - selected */}
    <rect x={42} y={46} width={76} height={16} rx={8} fill="currentColor" fillOpacity={0.14} />
    <circle cx={51} cy={54} r={5} fill="currentColor" />
    <path
      d="M48.6 54l1.8 1.8 3.2-3.4"
      stroke="var(--hb-surface)"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x={62} y={51} width={38} height={6} rx={3} fill="currentColor" fillOpacity={0.6} />

    {/* option C */}
    <circle cx={51} cy={70} r={5} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
    <rect x={62} y={67} width={42} height={6} rx={3} fill="currentColor" fillOpacity={0.18} />

    {/* option D */}
    <circle cx={51} cy={83} r={4} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
    <rect x={62} y={80.5} width={32} height={5} rx={2.5} fill="currentColor" fillOpacity={0.18} />
  </svg>
);

export default MultipleChoiceIllustration;
