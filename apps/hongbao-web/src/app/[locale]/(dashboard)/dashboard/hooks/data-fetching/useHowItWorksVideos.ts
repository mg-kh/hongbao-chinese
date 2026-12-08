import useApiQuery from "@/hooks/fetching/useApiQuery";
import { THowItWorksVideoRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

const useHowItWorksVideos = () => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: THowItWorksVideoRes[] },
    THowItWorksVideoRes[]
  >({
    url: "dashboard/general/how-it-works-video",
    key: "how_it_works_video",
    select: (res) => res?.data,
  });

  return { data: data || [], isLoading, isFetching };
};

export default useHowItWorksVideos;
