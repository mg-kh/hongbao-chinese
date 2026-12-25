export type TReelCategoryRes = {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  _count?: { reels: number };
};

type TReelBase = {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  categoryId: string;
  category: { id: string; name: string };
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** A row of `GET dashboard/reel`. */
export type TDashboardReel = TReelBase & {
  seasonCount: number;
  episodeCount: number;
};

export type TReelEpisode = {
  id: string;
  seasonId: string;
  number: number;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  /** Seconds. */
  duration: number | null;
  published: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
};

export type TReelSeason = {
  id: string;
  reelId: string;
  number: number;
  title: string | null;
  episodes: TReelEpisode[];
};

/** `GET dashboard/reel/:id`: the reel with every season and episode. */
export type TDashboardReelDetail = TReelBase & { seasons: TReelSeason[] };
