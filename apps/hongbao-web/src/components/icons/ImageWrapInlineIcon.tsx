import * as React from "react";

/** Image on its own line, text above and below (no wrapping). */
const ImageWrapInlineIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <line x1={3} y1={4} x2={21} y2={4} />
    <rect x={7} y={8} width={10} height={8} rx={1} fill="currentColor" fillOpacity={0.25} />
    <line x1={3} y1={20} x2={21} y2={20} />
  </svg>
);

export default ImageWrapInlineIcon;
