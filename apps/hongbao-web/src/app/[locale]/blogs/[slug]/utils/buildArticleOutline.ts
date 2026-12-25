export interface ArticleOutlineItem {
  id: string;
  value: string;
  /** 1 = Title, 2 = Subtitle / Heading 1, 3 = Heading 2, 4 = Heading 3. */
  depth: number;
}

/** Marks every outline target so the scroll spy can find it in the DOM. */
export const OUTLINE_TARGET_SELECTOR = "[data-outline-depth]";

// Title, Subtitle and Heading 1-3 as saved by CustomRichTextEditor:
// <h1 data-type="title">, <p data-type="subtitle">, <h1>, <h2>, <h3>.
// Other paragraphs match too and are left untouched.
const BLOCK_PATTERN = /<(h[1-3]|p)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  nbsp: " ",
};

const toPlainText = (innerHtml: string) =>
  innerHtml
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name])
    .replace(/\s+/g, " ")
    .trim();

// Keeps letters and digits of any script (Chinese, Burmese marks included)
// so the anchors stay readable in shared links.
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "section";

const getDepth = (tag: string, attrs: string) => {
  const isTitle = /data-type="title"/.test(attrs);
  const isSubtitle = /data-type="subtitle"/.test(attrs);
  if (tag === "p") return isSubtitle ? 2 : null;
  if (tag === "h1") return isTitle ? 1 : 2;
  return tag === "h2" ? 3 : 4;
};

/**
 * Gives every Title, Subtitle and Heading 1-3 in the post a stable `id`
 * (plus `data-outline-depth`) and returns them in reading order, so the
 * outline can be rendered on the server and link straight to each block.
 */
export const buildArticleOutline = (html: string) => {
  const items: ArticleOutlineItem[] = [];
  const usedIds = new Set<string>();

  const anchoredHtml = html.replace(
    BLOCK_PATTERN,
    (match, rawTag: string, rawAttrs: string | undefined, inner: string) => {
      const tag = rawTag.toLowerCase();
      const attrs = (rawAttrs ?? "").replace(/\s(id|data-outline-depth)="[^"]*"/g, "");
      const depth = getDepth(tag, attrs);
      const value = toPlainText(inner);
      if (depth === null || !value) return match;

      const base = slugify(value);
      let id = base;
      for (let n = 2; usedIds.has(id); n += 1) id = `${base}-${n}`;
      usedIds.add(id);

      items.push({ id, value, depth });
      return `<${tag} id="${id}" data-outline-depth="${depth}"${attrs}>${inner}</${tag}>`;
    },
  );

  return { html: anchoredHtml, items };
};
