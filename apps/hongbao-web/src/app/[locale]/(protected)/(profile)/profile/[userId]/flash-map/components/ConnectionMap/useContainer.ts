"use client";

import { layoutMap } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/mapLayout";
import useZoom from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/useZoom";
import {
  branchMatch,
  type TRelationBranch,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";
import { useId, useMemo, useState } from "react";

/**
 * Map state: the layout (rebuilt only when the branches change), zoom, and
 * the branch under the pointer / keyboard focus. Fading the other branches
 * is one scoped CSS rule rather than a prop on every node, so hovering only
 * re-renders the main card and that rule.
 */
const useContainer = (branches: TRelationBranch[]) => {
  const mapId = useId();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const layout = useMemo(() => layoutMap(branches), [branches]);
  const zoom = useZoom(layout.width, layout.height);

  const active = branches.find((b) => b.key === activeKey);
  const quote = (v: string) => `"${v.replace(/["\\]/g, "\\$&")}"`;
  const fadeCss = activeKey
    ? `[data-map=${quote(mapId)}] [data-branch]:not([data-branch=${quote(activeKey)}]){opacity:.25}`
    : "";

  return {
    mapId,
    fadeCss,
    activeMatch: branchMatch(active),
    setActiveKey,
    ...layout,
    ...zoom,
  };
};

export default useContainer;
