"use client";

import { useSearchParams } from "next/navigation";
import ReelsHome from "@/app/[locale]/reels/components/ReelsHome/ReelsHome";
import ReelsPage from "@/app/[locale]/reels/components/ReelsPage/ReelsPage";

/**
 * `/reels` opens on the browse home; a series (`reel`), a shared episode
 * (`ep`) or `view=feed` opens the swipe feed.
 */
const ReelsEntry = () => {
  const searchParams = useSearchParams();
  const inFeed =
    searchParams.has("reel") ||
    searchParams.has("ep") ||
    searchParams.get("view") === "feed";
  return inFeed ? <ReelsPage /> : <ReelsHome />;
};

export default ReelsEntry;
