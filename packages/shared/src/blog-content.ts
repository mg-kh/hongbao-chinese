const IMG_SRC = /<img\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi;

/**
 * URL of the first uploaded image in editor HTML, or null. The API stores it
 * as `Blog.coverImage`; the dashboard editor previews the same value live.
 * Inline base64 images are skipped: storing a data URI as the cover would
 * copy the whole image into every list response.
 */
export const firstImageUrl = (html: string): string | null => {
  for (const [, src] of html.matchAll(IMG_SRC)) {
    if (!src) continue;
    const url = src.replace(/&amp;/g, "&").trim();
    if (/^https?:\/\//i.test(url)) return url;
  }
  return null;
};
