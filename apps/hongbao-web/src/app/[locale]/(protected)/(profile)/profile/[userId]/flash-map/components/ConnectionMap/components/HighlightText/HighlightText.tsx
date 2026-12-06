import type { TTextPart } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";
import React from "react";

const HIT = "fill-hongbao-orange-600! dark:fill-night-orange!";

interface Props {
  parts: TTextPart[];
  /** Classes for the shared character / syllable. */
  hitClassName?: string;
  /** Classes for the rest - only when something is highlighted. */
  missClassName?: string;
  hitWeight?: number;
}

/** SVG text content with the shared part of a word or its pinyin picked out. */
const HighlightText: React.FC<Props> = ({
  parts,
  hitClassName = HIT,
  missClassName,
  hitWeight = 700,
}) => (
  <>
    {parts.map((part, i) => (
      <tspan
        key={i}
        className={part.hit ? hitClassName : missClassName}
        fontWeight={part.hit ? hitWeight : undefined}
      >
        {part.text}
      </tspan>
    ))}
  </>
);

export default HighlightText;
