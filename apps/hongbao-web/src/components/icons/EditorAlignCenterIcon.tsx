import * as React from "react";

type Props = React.SVGProps<SVGSVGElement> & { size?: number | string };

/** Align center - same glyph as the rich text editor toolbar. */
const EditorAlignCenterIcon = ({ size = 16, ...props }: Props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M4 6l16 0" />
    <path d="M8 12l8 0" />
    <path d="M6 18l12 0" />
  </svg>
);

export default EditorAlignCenterIcon;
