import usePublicHowItWorksVideos from "@/hooks/global-data-fetching/usePublicHowItWorksVideos";

const useContainer = () => {
  const { videos, isLoading } = usePublicHowItWorksVideos();

  return { videos, isLoading };
};

export default useContainer;
