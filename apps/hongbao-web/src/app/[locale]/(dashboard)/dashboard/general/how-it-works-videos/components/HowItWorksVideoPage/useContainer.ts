import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useHowItWorksVideos from "../../../../hooks/data-fetching/useHowItWorksVideos";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: howItWorksVideos, isLoading } = useHowItWorksVideos();

  return { open, opened, howItWorksVideos, isLoading };
};

export default useContainer;
