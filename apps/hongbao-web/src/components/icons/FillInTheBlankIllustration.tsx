import * as React from "react";

/** A sentence with a gap, above a text field with a typed word and caret. Accent = currentColor. */
const FillInTheBlankIllustration = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 160 100"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* sentence with a blank */}
    <rect x={14} y={20} width={38} height={6} rx={3} fill="currentColor" fillOpacity={0.45} />
    <rect x={60} y={28} width={40} height={4} rx={2} fill="currentColor" />
    <rect x={108} y={20} width={38} height={6} rx={3} fill="currentColor" fillOpacity={0.45} />

    {/* text field */}
    <rect x={22} y={50} width={116} height={34} rx={10} fill="var(--hb-surface)" />
    <rect
      x={22}
      y={50}
      width={116}
      height={34}
      rx={10}
      stroke="currentColor"
      strokeWidth={2}
    />
    <rect x={34} y={63} width={34} height={8} rx={4} fill="currentColor" fillOpacity={0.55} />
    <rect x={73} y={59} width={3} height={16} rx={1.5} fill="currentColor" />
  </svg>
);

export default FillInTheBlankIllustration;
