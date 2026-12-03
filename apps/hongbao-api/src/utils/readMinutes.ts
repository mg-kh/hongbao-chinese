const CJK_CHAR = /[㐀-鿿豈-﫿]/g;

// Rough reading speeds: ~300 Chinese characters or ~200 words per minute.
const CJK_CHARS_PER_MINUTE = 300;
const WORDS_PER_MINUTE = 200;

/** Estimates reading time (whole minutes, at least 1) for editor HTML. */
export const estimateReadMinutes = (html: string): number => {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  const cjkChars = text.match(CJK_CHAR)?.length ?? 0;
  const words = text.replace(CJK_CHAR, ' ').split(/\s+/).filter(Boolean).length;

  const minutes = cjkChars / CJK_CHARS_PER_MINUTE + words / WORDS_PER_MINUTE;
  return Math.max(1, Math.round(minutes));
};
