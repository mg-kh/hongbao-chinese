import { TReelListItem } from "@/types/reel.type";
import { episodeThumbnail } from "@/utils/youtube";

/** Opens the feed on a series, from its first episode. */
export const seriesHref = (s: TReelListItem) => ({
  pathname: "/reels" as const,
  query: { reel: s.id },
});

/** The series' cover, else its first episode's thumbnail. */
export const seriesCover = (s: TReelListItem) =>
  s.coverImage ?? (s.firstEpisode ? episodeThumbnail(s.firstEpisode) : null);
