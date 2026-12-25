import React from "react";
import Leaf from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/FlashMapSample/components/Leaf/Leaf";
import {
  CENTER,
  curve,
  H,
  HUB,
  HUB_Y,
  LEAF,
  W,
} from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/FlashMapSample/flashMapLayout";
import { SAMPLE_MAP } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/sampleData";

/** A static picture of the Flash Map on sample words; display only. */
const FlashMapSample = () => {
  const { center, hubs } = SAMPLE_MAP;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto! block! h-auto! w-full! max-w-[640px]!"
    >
      {/* edges */}
      <g fill="none" strokeWidth={2} className="stroke-hongbao-orange-200!">
        {hubs.map((hub, h) => {
          const hy = HUB_Y[h];
          const ys = hub.leaves.map((_, i) => hy + (i - 1) * LEAF.gap);
          return (
            <React.Fragment key={hub.char}>
              <path
                d={curve(
                  CENTER.x + CENTER.w / 2,
                  CENTER.y,
                  HUB.x - HUB.w / 2,
                  hy,
                )}
              />
              {ys.map((ly) => (
                <path key={ly} d={curve(HUB.x + HUB.w / 2, hy, LEAF.x, ly)} />
              ))}
            </React.Fragment>
          );
        })}
      </g>

      {/* related words */}
      {hubs.map((hub, h) =>
        hub.leaves.map((leaf, i) => (
          <Leaf
            key={leaf.word}
            leaf={leaf}
            char={hub.char}
            y={HUB_Y[h] + (i - 1) * LEAF.gap}
          />
        )),
      )}

      {/* shared-character hubs */}
      {hubs.map((hub, h) => (
        <g key={hub.char}>
          <rect
            x={HUB.x - HUB.w / 2}
            y={HUB_Y[h] - HUB.h / 2}
            width={HUB.w}
            height={HUB.h}
            rx={HUB.h / 2}
            className="fill-hongbao-orange-50! stroke-hongbao-orange-300!"
          />
          <text
            lang="zh"
            x={HUB.x}
            y={HUB_Y[h]}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={18}
            fontWeight={700}
            className="fill-hongbao-orange-700! dark:fill-night-orange!"
          >
            {hub.char}
          </text>
        </g>
      ))}

      {/* the selected word */}
      <rect
        x={CENTER.x - CENTER.w / 2}
        y={CENTER.y - CENTER.h / 2}
        width={CENTER.w}
        height={CENTER.h}
        rx={18}
        className="fill-hongbao-orange-500!"
      />
      <text
        lang="zh"
        x={CENTER.x}
        y={CENTER.y - 9}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={28}
        fontWeight={800}
        className="fill-white!"
      >
        {center.word}
      </text>
      <text
        x={CENTER.x}
        y={CENTER.y + 19}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={12}
        className="fill-white/85!"
      >
        {center.pinyin}
      </text>
    </svg>
  );
};

export default FlashMapSample;
