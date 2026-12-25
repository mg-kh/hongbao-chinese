export type TReelCategory = { id: string; name: string };

/** One video of the `GET reels/feed` page. */
export type TReelFeedEpisode = {
  id: string;
  number: number;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  /** Seconds. */
  duration: number | null;
  viewCount: number;
  createdAt: string;
  season: {
    id: string;
    number: number;
    title: string | null;
    reel: {
      id: string;
      title: string;
      coverImage: string | null;
      category: TReelCategory;
    };
  };
};

export type TReelFeedPage = {
  items: TReelFeedEpisode[];
  /** Pass as `cursor` for the next page; null on the last one. */
  nextCursor: string | null;
};

/** `GET reels/:id`: a series with its seasons and episodes, in order. */
export type TPublicReel = {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  publishedAt: string | null;
  category: TReelCategory;
  seasons: {
    id: string;
    number: number;
    title: string | null;
    episodes: {
      id: string;
      number: number;
      title: string;
      videoUrl: string;
      thumbnailUrl: string | null;
      duration: number | null;
      viewCount: number;
    }[];
  }[];
};

/** One series of `GET reels`, for the reels home page. */
export type TReelListItem = {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  publishedAt: string | null;
  category: TReelCategory;
  seasonCount: number;
  episodeCount: number;
  /** Total views of its episodes. */
  viewCount: number;
  firstEpisode: {
    id: string;
    videoUrl: string;
    thumbnailUrl: string | null;
  } | null;
};
