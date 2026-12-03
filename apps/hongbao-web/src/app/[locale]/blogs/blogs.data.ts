/**
 * Categories are created in the dashboard, so their look can't be hard-coded.
 * Each category id maps to a stable palette entry: same category, same colour
 * on every page and every visit.
 */
const CATEGORY_PALETTE = [
  { cover: "from-hongbao-red-500 to-hongbao-maroon-700", badge: "hongbao-red" },
  {
    cover: "from-hongbao-orange-500 to-hongbao-red-600",
    badge: "hongbao-orange",
  },
  {
    cover: "from-hongbao-gold-500 to-hongbao-orange-600",
    badge: "hongbao-gold",
  },
  {
    cover: "from-hongbao-maroon-500 to-hongbao-brown-700",
    badge: "hongbao-maroon",
  },
  {
    cover: "from-hongbao-brown-500 to-hongbao-maroon-700",
    badge: "hongbao-brown",
  },
] as const;

const paletteFor = (categoryId: string) => {
  let hash = 0;
  for (const char of categoryId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return CATEGORY_PALETTE[hash % CATEGORY_PALETTE.length];
};

/** Tailwind gradient classes for a category's cover (posts have no cover images). */
export const categoryCover = (categoryId: string) =>
  paletteFor(categoryId).cover;

/** Mantine colour name for a category's badge. */
export const categoryBadge = (categoryId: string) =>
  paletteFor(categoryId).badge;

/** Byline shown on every public post in place of the individual author. */
export const BLOG_PUBLISHER = "Hong Bao - Chinese Online Class";

/**
 * Published posts change rarely, so the public queries stay fresh for a few
 * minutes: going list -> post -> back (or between posts) reuses the cache
 * instead of refetching. Dashboard saves invalidate these keys anyway.
 */
export const PUBLIC_BLOG_STALE_TIME = 5 * 60 * 1000;
