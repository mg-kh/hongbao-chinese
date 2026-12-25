// YouTube ids are 11 characters of [A-Za-z0-9_-].
const ID = "([\\w-]{11})";
const PATTERNS = [
  // youtube.com/watch?v=ID, m.youtube.com/watch?v=ID&t=1
  new RegExp(`[?&]v=${ID}`),
  // youtu.be/ID
  new RegExp(`youtu\\.be/${ID}`),
  // youtube.com/shorts/ID, /embed/ID, /live/ID, youtube-nocookie.com/embed/ID
  new RegExp(`youtube(?:-nocookie)?\\.com/(?:shorts|embed|live|v)/${ID}`),
];

/** The video id of a YouTube link (watch, youtu.be, Shorts, embed, live), or null. */
export const youtubeVideoId = (url?: string | null) => {
  if (!url || !/youtu\.?be/.test(url)) return null;
  for (const pattern of PATTERNS) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

export const isYouTubeUrl = (url?: string | null) => !!youtubeVideoId(url);

/** YouTube's own poster for a video; every video has `hqdefault`. */
export const youtubeThumbnail = (id: string) =>
  `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const youtubeWatchUrl = (id: string) =>
  `https://www.youtube.com/watch?v=${id}`;

/**
 * The form Vidstack plays: it recognises `youtube/ID` and standard watch
 * links, but not Shorts or live links, so every YouTube link is normalised.
 * Other URLs are returned unchanged.
 */
export const playableVideoSrc = (url: string) => {
  const id = youtubeVideoId(url);
  return id ? `youtube/${id}` : url;
};

/** An episode's own thumbnail, else its YouTube poster, else null. */
export const episodeThumbnail = (ep: {
  thumbnailUrl: string | null;
  videoUrl: string;
}) => {
  if (ep.thumbnailUrl) return ep.thumbnailUrl;
  const id = youtubeVideoId(ep.videoUrl);
  return id ? youtubeThumbnail(id) : null;
};
