import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TDashboardReelDetail } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

/** Query key of one reel; under "reel" so every reel mutation refreshes it. */
export const reelDetailKey = (reelId?: string) => ["reel", "detail", reelId];

/** Keys every reel, season or episode change invalidates. */
export const REEL_INVALIDATE_KEYS = ["reel", "reel_category", "public_reels"];

const useReelDetail = (reelId?: string) =>
  useApiQuery<{ data: TDashboardReelDetail }, TDashboardReelDetail>({
    url: `dashboard/reel/${reelId}`,
    key: reelDetailKey(reelId),
    select: (res) => res?.data,
    enabled: !!reelId,
  });

export default useReelDetail;
