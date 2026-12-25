"use client";

import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TPublicReel } from "@/types/reel.type";
import { useState } from "react";

const useContainer = (reelId: string, currentEpisodeId?: string) => {
  const { data: reel, isLoading } = useApiQuery<
    { data: TPublicReel },
    TPublicReel
  >({
    url: `reels/${reelId}`,
    isPublic: true,
    key: ["public_reels", "detail", reelId],
    select: (res) => res?.data,
    staleTime: 5 * 60 * 1000,
  });

  // Open on the season of the episode being watched.
  const [pickedSeasonId, setPickedSeasonId] = useState<string | null>(null);
  const seasons = reel?.seasons ?? [];
  const playingSeasonId = seasons.find((s) =>
    s.episodes.some((e) => e.id === currentEpisodeId),
  )?.id;
  const seasonId = pickedSeasonId ?? playingSeasonId ?? seasons[0]?.id ?? null;
  const season = seasons.find((s) => s.id === seasonId);

  return {
    reel,
    isLoading,
    seasons,
    seasonId,
    setSeasonId: setPickedSeasonId,
    episodes: season?.episodes ?? [],
  };
};

export default useContainer;
