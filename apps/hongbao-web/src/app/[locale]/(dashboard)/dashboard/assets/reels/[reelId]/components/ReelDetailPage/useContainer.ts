import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useParams } from "next/navigation";
import { useState } from "react";
import useReelDetail, {
  REEL_INVALIDATE_KEYS,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/hooks/useReelDetail";
import {
  TReelEpisode,
  TReelSeason,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

type TSeasonModal = { season?: TReelSeason } | null;
type TEpisodeModal = { seasonId: string; episode?: TReelEpisode } | null;

const nextAfter = (numbers: number[]) =>
  numbers.length ? Math.max(...numbers) + 1 : 1;

const useContainer = () => {
  const { reelId } = useParams<{ reelId: string }>();
  const { open: openReelDrawer, opened: reelDrawerOpened } = useEditDrawer();
  const { data: reel, isLoading } = useReelDetail(reelId);
  const seasons = reel?.seasons ?? [];

  const [seasonModal, setSeasonModal] = useState<TSeasonModal>(null);
  const [episodeModal, setEpisodeModal] = useState<TEpisodeModal>(null);
  const [seasonToDelete, setSeasonToDelete] = useState<TReelSeason | null>(
    null,
  );

  const { mutate: deleteSeason, isPending: isDeletingSeason } =
    useMutationQuery({
      url: `dashboard/reel-season/${seasonToDelete?.id}`,
      method: "delete",
      invalidateKeys: REEL_INVALIDATE_KEYS,
    });

  const { mutate: savePublished, isPending: isPublishing } = useMutationQuery({
    url: `dashboard/reel/${reelId}`,
    method: "patch",
    invalidateKeys: REEL_INVALIDATE_KEYS,
  });

  const publish = () =>
    savePublished(
      { published: true },
      {
        onSuccess: () => showSuccessNoti("Reel published"),
        onError: (e: unknown) => showErrorNoti(apiErrorMessage(e)),
      },
    );

  const confirmDeleteSeason = () =>
    deleteSeason(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          setSeasonToDelete(null);
        },
        onError: (e: unknown) => showErrorNoti(apiErrorMessage(e)),
      },
    );

  const episodeSeason = seasons.find((s) => s.id === episodeModal?.seasonId);

  return {
    reelId,
    reel,
    seasons,
    isLoading,
    reelDrawerOpened,
    openEditReel: () => openReelDrawer(reelId),
    seasonModal,
    openAddSeason: () => setSeasonModal({}),
    openEditSeason: (season: TReelSeason) => setSeasonModal({ season }),
    closeSeasonModal: () => setSeasonModal(null),
    nextSeasonNumber: nextAfter(seasons.map((s) => s.number)),
    episodeModal,
    openAddEpisode: (seasonId: string) => setEpisodeModal({ seasonId }),
    openEditEpisode: (seasonId: string, episode: TReelEpisode) =>
      setEpisodeModal({ seasonId, episode }),
    closeEpisodeModal: () => setEpisodeModal(null),
    nextEpisodeNumber: nextAfter(
      episodeSeason?.episodes.map((e) => e.number) ?? [],
    ),
    seasonToDelete,
    setSeasonToDelete,
    confirmDeleteSeason,
    isDeletingSeason,
    episodeCount: seasons.reduce((n, s) => n + s.episodes.length, 0),
    // What the reels page will show: published episodes of a published reel.
    visibleEpisodeCount: seasons.reduce(
      (n, s) => n + s.episodes.filter((e) => e.published).length,
      0,
    ),
    publish,
    isPublishing,
  };
};

export default useContainer;
