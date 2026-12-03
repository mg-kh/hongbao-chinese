/**
 * ASCII slug from a title. Non-Latin text (Chinese, Burmese) is dropped, so a
 * title without Latin characters yields "" and the author types the slug.
 */
export const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
