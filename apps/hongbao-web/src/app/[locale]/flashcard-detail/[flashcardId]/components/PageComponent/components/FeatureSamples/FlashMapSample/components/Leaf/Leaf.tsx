import React from "react";
import Word from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/FlashMapSample/components/Word/Word";
import { LEAF } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/FlashMapSample/flashMapLayout";
import { type TSampleMapLeaf } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/sampleData";

interface Props {
  leaf: TSampleMapLeaf;
  char: string;
  y: number;
}

const Leaf: React.FC<Props> = ({ leaf, char, y }) => (
  <g>
    <rect
      x={LEAF.x}
      y={y - LEAF.h / 2}
      width={LEAF.w}
      height={LEAF.h}
      rx={12}
      strokeWidth={1.5}
      className="fill-surface! stroke-hongbao-orange-100!"
    />
    <text
      lang="zh"
      x={LEAF.x + LEAF.w / 2}
      y={y - 7}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={20}
    >
      <Word word={leaf.word} char={char} />
    </text>
    <text
      x={LEAF.x + LEAF.w / 2}
      y={y + 14}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      className="fill-gray-500!"
    >
      {leaf.pinyin}
    </text>
  </g>
);

export default Leaf;
