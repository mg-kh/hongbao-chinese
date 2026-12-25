import useApiQuery from "@/hooks/fetching/useApiQuery";

/** Active tutorial video (Dashboard > General > How It Works Videos). */
export type TPublicHowItWorksVideo = {
  id: string;
  title: string;
  url: string;
  description: string | null;
};

type Options = {
  /** Only videos flagged "Show on home page". */
  homePage?: boolean;
};

const usePublicHowItWorksVideos = ({ homePage = false }: Options = {}) => {
  const { data, isLoading } = useApiQuery<
    { data: TPublicHowItWorksVideo[] },
    TPublicHowItWorksVideo[]
  >({
    url: "how-it-works-videos",
    isPublic: true,
    key: homePage
      ? "public_home_how_it_works_videos"
      : "public_how_it_works_videos",
    params: homePage ? { homePage: "true" } : undefined,
    select: (res) => res?.data,
    staleTime: 5 * 60 * 1000,
  });

  return { videos: data ?? [], isLoading };
};

export default usePublicHowItWorksVideos;
