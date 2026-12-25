import type { THubNode } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/mapLayout";
import React, { memo } from "react";

interface Props {
  hubs: THubNode[];
}

/**
 * Every line of the map, drawn first so the nodes sit on top. Memoised on
 * the layout, so hovering and zooming don't redraw them.
 */
const MapEdges: React.FC<Props> = ({ hubs }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {hubs.map((hub) => (
      <g
        key={hub.branch.key}
        data-branch={hub.branch.key}
        className="transition-opacity! duration-150!"
      >
        <path
          d={hub.edge}
          strokeWidth={2.5}
          className="stroke-hongbao-orange-300!"
        />
        {hub.leaves.map((leaf) => (
          <path
            key={leaf.key}
            d={leaf.edge}
            strokeWidth={1.5}
            className="stroke-hongbao-orange-200!"
          />
        ))}
      </g>
    ))}
  </g>
);

export default memo(MapEdges);
