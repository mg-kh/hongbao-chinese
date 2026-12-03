import * as React from "react";

type Props = React.SVGProps<SVGSVGElement> & { size?: number | string };

/** Horizontal rule - same glyph as the rich text editor toolbar. */
const EditorDividerIcon = ({ size = 16, ...props }: Props) => (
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
    <path d="M5 12h2" />
    <path d="M17 12h2" />
    <path d="M11 12h2" />
  </svg>
);

export default EditorDividerIcon;
