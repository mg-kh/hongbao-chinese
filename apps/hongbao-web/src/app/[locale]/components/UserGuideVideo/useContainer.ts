import usePublicHowItWorksVideos from "@/hooks/global-data-fetching/usePublicHowItWorksVideos";
import { useState } from "react";

const useContainer = () => {
  const { videos, isLoading } = usePublicHowItWorksVideos({ homePage: true });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Fall back to the first video until the user picks one (or if the picked
  // one disappears after a refetch).
  const activeVideo = videos.find((v) => v.id === selectedId) ?? videos[0];

  return { videos, isLoading, activeVideo, setSelectedId };
};

export default useContainer;
