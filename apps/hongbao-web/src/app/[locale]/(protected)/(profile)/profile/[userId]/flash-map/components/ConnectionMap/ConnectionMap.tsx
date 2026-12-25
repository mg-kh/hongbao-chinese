"use client";

import CenterNode from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/CenterNode/CenterNode";
import HubNode from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/HubNode/HubNode";
import LeafNode from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/LeafNode/LeafNode";
import MapEdges from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/MapEdges/MapEdges";
import MoreNode from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/MoreNode/MoreNode";
import ZoomControls from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/components/ZoomControls/ZoomControls";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/useContainer";
import {
  branchMatch,
  type TRelationBranch,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";
import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import { useTranslations } from "next-intl";
import React, { memo } from "react";

interface Props {
  card: TCard;
  branches: TRelationBranch[];
  /** Arrow side of a related card: re-centre the map on it. */
  onSelect: (cardId: string) => void;
  /** Word side of a related card: show its meaning. */
  onPreview: (cardId: string) => void;
}

/**
 * Left-to-right tree of how the selected card connects to the user's other
 * cards: the card on the left, a hub per shared character or pinyin
 * syllable, and the related cards to the right of each hub.
 */
const ConnectionMap: React.FC<Props> = ({
  card,
  branches,
  onSelect,
  onPreview,
}) => {
  const t = useTranslations("Profile.FlashMap.Detail");
  const {
    mapId,
    fadeCss,
    activeMatch,
    setActiveKey,
    hubs,
    viewBox,
    width,
    height,
    zoom,
    scale,
    scrollRef,
    zoomIn,
    zoomOut,
    resetZoom,
    canZoomIn,
    canZoomOut,
  } = useContainer(branches);

  return (
    <div className="relative!">
      <ZoomControls
        zoom={zoom}
        canZoomIn={canZoomIn}
        canZoomOut={canZoomOut}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onReset={resetZoom}
      />

      <div
        ref={scrollRef}
        className="max-h-[60vh]! overflow-auto! rounded-xl! bg-gray-50/50!"
      >
        <svg
          data-map={mapId}
          viewBox={viewBox}
          role="group"
          aria-label={t("map_label", { word: card.cnWord })}
          width={width * scale}
          height={height * scale}
          className="mx-auto! block! max-w-none!"
        >
          <style>{fadeCss}</style>
          <MapEdges hubs={hubs} />

          {hubs.map((hub) => {
            const { char, syllable } = branchMatch(hub.branch);
            return hub.leaves.map((leaf) =>
              leaf.card ? (
                <LeafNode
                  key={leaf.key}
                  branchKey={hub.branch.key}
                  cardId={leaf.card.id}
                  word={leaf.card.cnWord}
                  pinyin={leaf.card.pinyin}
                  char={char}
                  syllable={syllable}
                  x={leaf.x}
                  y={leaf.y}
                  onPreview={onPreview}
                  onSelect={onSelect}
                  onActivate={setActiveKey}
                />
              ) : (
                <MoreNode
                  key={leaf.key}
                  branchKey={hub.branch.key}
                  x={leaf.x}
                  y={leaf.y}
                  more={leaf.more}
                />
              ),
            );
          })}

          {hubs.map((hub) => (
            <HubNode
              key={hub.branch.key}
              branchKey={hub.branch.key}
              kind={hub.branch.kind}
              label={
                hub.branch.kind === "char"
                  ? hub.branch.char
                  : hub.branch.syllable
              }
              x={hub.x}
              y={hub.y}
              w={hub.w}
              onActivate={setActiveKey}
            />
          ))}

          <CenterNode
            word={card.cnWord}
            pinyin={card.pinyin}
            char={activeMatch.char}
            syllable={activeMatch.syllable}
          />
        </svg>
      </div>
    </div>
  );
};

export default memo(ConnectionMap);
