import React from "react";
import { SAMPLE_MAP, type TSampleMapLeaf } from "./sampleData";

// Static layout (SVG units): center card on the left, a hub per shared
// character in the middle, the related words on the right.
const W = 600;
const H = 340;
const CENTER = { x: 110, y: H / 2, w: 140, h: 76 };
const HUB = { x: 290, w: 48, h: 38 };
const LEAF = { x: 380, w: 150, h: 48, gap: 56 };
const HUB_Y = [90, 250];

const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const mid = (x1 + x2) / 2;
  return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
};

/** Word with the shared character emphasized. */
const Word: React.FC<{ word: string; char: string }> = ({ word, char }) => (
  <>
    {Array.from(word).map((c, i) => (
      <tspan
        key={i}
        fontWeight={c === char ? 900 : 700}
        className={c === char ? "fill-hongbao-orange-600!" : "fill-gray-900!"}
      >
        {c}
      </tspan>
    ))}
  </>
);

const Leaf: React.FC<{ leaf: TSampleMapLeaf; char: string; y: number }> = ({
  leaf,
  char,
  y,
}) => (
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
