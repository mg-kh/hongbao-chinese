import HighlightText from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/HighlightText/HighlightText";
import {
  LEAF,
  LEAF_ARROW_W,
  roundedRect,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/mapLayout";
import {
  onActivateKey,
  wordParts,
  wordSize,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/text";
import { pinyinParts } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React, { memo } from "react";

interface Props {
  branchKey: string;
  cardId: string;
  word: string;
  pinyin: string;
  /** Shared character to pick out in the word (character branches). */
  char?: string;
  /** Shared syllable key to pick out in the pinyin (pinyin branches). */
  syllable?: string;
  x: number;
  y: number;
  /** Word side: show the card's meaning. */
  onPreview: (cardId: string) => void;
  /** Arrow side: re-centre the map on the card. */
  onSelect: (cardId: string) => void;
  onActivate: (key: string | null) => void;
}

/**
 * A related card in two parts: the word (opens its meaning) and an arrow
 * strip (continues the map from it). Only takes plain values, so memo keeps
 * it from redrawing on hover, zoom or when another card changes.
 */
const LeafNode: React.FC<Props> = ({
  branchKey,
  cardId,
  word,
  pinyin,
  char,
  syllable,
  x: cx,
  y: cy,
  onPreview,
  onSelect,
  onActivate,
}) => {
  const t = useTranslations("Profile.FlashMap.Detail");
  const x = cx - LEAF.w / 2;
  const y = cy - LEAF.h / 2;
  const mainW = LEAF.w - LEAF_ARROW_W;
  const mainX = x + mainW / 2;
  const arrowX = x + mainW + LEAF_ARROW_W / 2;
  const preview = () => onPreview(cardId);
  const select = () => onSelect(cardId);

  return (
    <g
      data-branch={branchKey}
      onMouseEnter={() => onActivate(branchKey)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(branchKey)}
      onBlur={() => onActivate(null)}
      className="transition-opacity! duration-150!"
    >
      <rect
        x={x}
        y={y}
        width={LEAF.w}
        height={LEAF.h}
        rx={12}
        strokeWidth={1.5}
        className="fill-surface! stroke-hongbao-orange-100!"
      />

      {/* word side: opens the meaning */}
      <g
        role="button"
        tabIndex={0}
        aria-label={t("show_meaning", { word })}
        onClick={preview}
        onKeyDown={onActivateKey(preview)}
        className="group/main! cursor-pointer! outline-none!"
      >
        <title>{t("show_meaning", { word })}</title>
        <path
          d={roundedRect(x, y, mainW, LEAF.h, 12, "left")}
          strokeWidth={1.5}
          className="fill-transparent! stroke-transparent! transition-colors! duration-150! group-hover/main:fill-hongbao-orange-50/60! group-focus-visible/main:stroke-hongbao-red-500!"
        />
        <text
          lang="zh"
          x={mainX}
          y={pinyin ? cy - 7 : cy}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={wordSize(word, 20)}
          fontWeight={700}
          className="fill-gray-900!"
        >
          <HighlightText parts={wordParts(word, char)} hitWeight={900} />
        </text>
        {pinyin && (
          <text
            x={mainX}
            y={cy + 14}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            className="fill-gray-500!"
          >
            <HighlightText parts={pinyinParts(pinyin, syllable)} />
          </text>
        )}
      </g>

      {/* arrow side: continue the map from this card */}
      <g
        role="link"
        tabIndex={0}
        aria-label={t("open_map_of", { word })}
        onClick={select}
        onKeyDown={onActivateKey(select)}
        className="group/arrow! cursor-pointer! outline-none!"
      >
        <title>{t("open_map_of", { word })}</title>
        <path
          d={roundedRect(x + mainW, y, LEAF_ARROW_W, LEAF.h, 12, "right")}
          strokeWidth={1.5}
          className="fill-hongbao-orange-50! stroke-transparent! transition-colors! duration-150! group-hover/arrow:fill-hongbao-orange-500! group-focus-visible/arrow:stroke-hongbao-red-500!"
        />
        <ArrowRightIcon
          x={arrowX - 7}
          y={cy - 7}
          size={14}
          weight="bold"
          className="pointer-events-none! text-hongbao-orange-600! transition-colors! duration-150! group-hover/arrow:text-white!"
        />
      </g>
      <line
        x1={x + mainW}
        x2={x + mainW}
        y1={y + 1}
        y2={y + LEAF.h - 1}
        strokeWidth={1}
        className="pointer-events-none! stroke-hongbao-orange-100!"
      />
    </g>
  );
};

export default memo(LeafNode);
