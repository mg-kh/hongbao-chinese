import { HUB_H } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/mapLayout";
import { useTranslations } from "next-intl";
import React, { memo } from "react";

interface Props {
  branchKey: string;
  kind: "char" | "pinyin";
  /** The shared character, or the syllable as written on the main card. */
  label: string;
  x: number;
  y: number;
  w: number;
  /** Marks this branch active (or none) for hover / focus highlighting. */
  onActivate: (key: string | null) => void;
}

/** Pill naming what a branch shares with the main card. */
const HubNode: React.FC<Props> = ({
  branchKey,
  kind,
  label,
  x,
  y,
  w,
  onActivate,
}) => {
  const t = useTranslations("Profile.FlashMap.Detail");
  const isChar = kind === "char";

  return (
    <g
      tabIndex={0}
      data-branch={branchKey}
      onMouseEnter={() => onActivate(branchKey)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(branchKey)}
      onBlur={() => onActivate(null)}
      className="outline-none! transition-opacity! duration-150!"
    >
      <title>
        {isChar
          ? t("shares_char", { char: label })
          : t("shares_pinyin", { syllable: label })}
      </title>
      <rect
        x={x - w / 2}
        y={y - HUB_H / 2}
        width={w}
        height={HUB_H}
        rx={HUB_H / 2}
        className="fill-hongbao-orange-50! stroke-hongbao-orange-300!"
      />
      <text
        lang={isChar ? "zh" : undefined}
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={isChar ? 18 : 14}
        fontWeight={700}
        className="fill-hongbao-orange-700! dark:fill-night-orange!"
      >
        {label}
      </text>
    </g>
  );
};

export default memo(HubNode);
