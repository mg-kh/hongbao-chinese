import { LEAF } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/mapLayout";
import { useTranslations } from "next-intl";
import React, { memo } from "react";

interface Props {
  branchKey: string;
  x: number;
  y: number;
  /** How many related cards didn't fit in the branch. */
  more: number;
}

/** Dashed "+N more" placeholder at the end of a long branch. */
const MoreNode: React.FC<Props> = ({ branchKey, x, y, more }) => {
  const t = useTranslations("Profile.FlashMap.Detail");

  return (
    <g data-branch={branchKey} className="transition-opacity! duration-150!">
      <rect
        x={x - LEAF.w / 2}
        y={y - LEAF.h / 2}
        width={LEAF.w}
        height={LEAF.h}
        rx={12}
        strokeDasharray="4 4"
        className="fill-surface! stroke-gray-300!"
      />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={13}
        fontWeight={600}
        className="fill-gray-500!"
      >
        {t("more", { count: more })}
      </text>
    </g>
  );
};

export default memo(MoreNode);
