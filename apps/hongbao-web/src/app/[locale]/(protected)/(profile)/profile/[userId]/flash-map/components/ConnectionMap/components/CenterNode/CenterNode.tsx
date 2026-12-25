import HighlightText from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/HighlightText/HighlightText";
import { CENTER } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/mapLayout";
import {
  wordParts,
  wordSize,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/text";
import { pinyinParts } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";
import React, { memo } from "react";

interface Props {
  word: string;
  pinyin: string;
  /** Shared character of the active branch, lit up while others dim. */
  char?: string;
  /** Shared syllable key of the active branch. */
  syllable?: string;
}

const HIT = "fill-white!";
const MISS = "fill-white/40!";

/** The selected card, at the root of the tree. */
const CenterNode: React.FC<Props> = ({ word, pinyin, char, syllable }) => {
  const highlighted = !!char || !!syllable;

  return (
    <g>
      <rect
        x={-CENTER.w / 2}
        y={-CENTER.h / 2}
        width={CENTER.w}
        height={CENTER.h}
        rx={18}
        className="fill-hongbao-orange-500!"
      />
      <text
        lang="zh"
        x={0}
        y={pinyin ? -9 : 0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={wordSize(word, 28)}
        fontWeight={800}
        className="fill-white!"
      >
        <HighlightText
          parts={wordParts(word, char)}
          hitClassName={HIT}
          missClassName={highlighted ? MISS : undefined}
          hitWeight={900}
        />
      </text>
      {pinyin && (
        <text
          x={0}
          y={19}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={12}
          className="fill-white/85!"
        >
          <HighlightText
            parts={pinyinParts(pinyin, syllable)}
            hitClassName={HIT}
            missClassName={highlighted ? MISS : undefined}
          />
        </text>
      )}
    </g>
  );
};

export default memo(CenterNode);
