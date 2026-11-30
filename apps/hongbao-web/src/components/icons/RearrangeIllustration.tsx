import * as React from "react";

/** Word tiles being put in order: one tile lifted and moving into an empty slot. Accent = currentColor. */
const RearrangeIllustration = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 160 100"
    fill="none"
    aria-hidden="true"
    {...props}
  >
    {/* answer line */}
    <rect x={14} y={56} width={132} height={34} rx={10} fill="currentColor" fillOpacity={0.08} />

    {/* placed tiles */}
    <rect x={22} y={63} width={34} height={20} rx={6} fill="var(--hb-surface)" />
    <rect x={22} y={63} width={34} height={20} rx={6} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
    <rect x={30} y={70.5} width={18} height={5} rx={2.5} fill="currentColor" fillOpacity={0.45} />

    <rect x={104} y={63} width={34} height={20} rx={6} fill="var(--hb-surface)" />
    <rect x={104} y={63} width={34} height={20} rx={6} stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
    <rect x={112} y={70.5} width={18} height={5} rx={2.5} fill="currentColor" fillOpacity={0.45} />

    {/* empty slot */}
    <rect
      x={63}
      y={63}
      width={34}
      height={20}
      rx={6}
      stroke="currentColor"
      strokeOpacity={0.45}
      strokeWidth={2}
      strokeDasharray="4 3"
    />

    {/* lifted tile */}
    <rect x={88} y={12} width={38} height={24} rx={7} fill="currentColor" />
    <rect x={97} y={21.5} width={20} height={5} rx={2.5} fill="var(--hb-surface)" />

    {/* move arrow */}
    <path
      d="M88 26c-14 2-20 12-20 28"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeDasharray="1 5"
    />
    <path
      d="M63 48l5 7 5-7"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default RearrangeIllustration;
