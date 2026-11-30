import * as React from "react";

/** Image floated right with text wrapping around its left side. */
const ImageWrapRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <rect x={13} y={4} width={8} height={8} rx={1} fill="currentColor" fillOpacity={0.25} />
    <line x1={3} y1={5} x2={10} y2={5} />
    <line x1={3} y1={11} x2={10} y2={11} />
    <line x1={3} y1={16} x2={21} y2={16} />
    <line x1={3} y1={20} x2={21} y2={20} />
  </svg>
);

export default ImageWrapRightIcon;
