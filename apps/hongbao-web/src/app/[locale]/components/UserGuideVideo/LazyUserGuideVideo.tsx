"use client";

import usePublicHowItWorksVideos from "@/hooks/global-data-fetching/usePublicHowItWorksVideos";
import dynamic from "next/dynamic";

const UserGuideVideo = dynamic(
  () => import("@/app/[locale]/components/UserGuideVideo/UserGuideVideo"),
);

/**
 * Loads the carousel and video player only once there are videos to show, so
 * they stay out of the home page's first load. Both share one cached request.
 */
const LazyUserGuideVideo = () => {
  const { videos } = usePublicHowItWorksVideos({ homePage: true });
  return videos.length > 0 ? <UserGuideVideo /> : null;
};

export default LazyUserGuideVideo;
