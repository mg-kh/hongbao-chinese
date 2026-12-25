import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";

/** Leaves drawn per branch; the rest are summed up in a "+N" node. */
export const MAX_LEAVES = 12;

export type TRelationBranch =
  | { kind: "char"; key: string; char: string; cards: TCard[] }
  /** `syllable` is shown as written on the selected card (with its tone). */
  | { kind: "pinyin"; key: string; syllable: string; cards: TCard[] };

const HAN = /\p{Script=Han}/u;

/** One pinyin syllable: optional initial, vowels, optional final. */
const SYLLABLE = /(?:[zcs]h|[bpmfdtnlgkhjqxrzcsyw])?[aeiouv]+(?:ng|n|r)?/g;

/** Unique Chinese characters of a word, in order. */
const hanChars = (word: string) =>
  [...new Set(Array.from(word))].filter((ch) => HAN.test(ch));

/** Lower-case, tone-free form used for matching ("Xué" → "xue", "lǜ" → "lv"). */
const plain = (syllable: string) =>
  syllable
    .toLowerCase()
    .normalize("NFD")
    .replace(/u\u0308|u:/g, "v")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");

/**
 * Syllables of a pinyin string, each with its written and tone-free form.
 * Spaced or apostrophe-separated pinyin splits cleanly; joined pinyin
 * ("xuésheng") is split with a syllable pattern, which is a close guess.
 */
const syllables = (pinyin: string | null | undefined) =>
  (pinyin ?? "")
    .trim()
    .split(/[\s'’-]+/)
    .filter(Boolean)
    .flatMap((chunk) => {
      const key = plain(chunk);
      const parts = key.match(SYLLABLE) ?? [];
      if (parts.length <= 1) return key ? [{ written: chunk, key }] : [];
      // written form isn't split reliably for joined pinyin - show the plain one
      return parts.map((p) => ({ written: p, key: p }));
    });

/**
 * Enrolled cards related to `selected`, grouped into mind-map branches: one
 * branch per Chinese character the words share, then one per pinyin
 * syllable they share (tones ignored). Each card shows up once, under the
 * first branch it matches.
 */
export const buildRelations = (
  selected: TCard,
  cards: TCard[],
): TRelationBranch[] => {
  const seen = new Set<string>([selected.id]);
  const pool = cards.filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });
  const taken = new Set<string>();
  const take = (match: (c: TCard) => boolean) =>
    pool.filter((c) => {
      if (taken.has(c.id) || !match(c)) return false;
      taken.add(c.id);
      return true;
    });

  const branches: TRelationBranch[] = [];

  for (const char of hanChars(selected.cnWord)) {
    const matched = take((c) => c.cnWord.includes(char));
    if (matched.length)
      branches.push({
        kind: "char",
        key: `char:${char}`,
        char,
        cards: matched,
      });
  }

  const keysOf = new Map(
    pool.map((c) => [c.id, new Set(syllables(c.pinyin).map((s) => s.key))]),
  );
  const done = new Set<string>();
  for (const { written, key } of syllables(selected.pinyin)) {
    if (done.has(key)) continue;
    done.add(key);
    const matched = take((c) => !!keysOf.get(c.id)?.has(key));
    if (matched.length)
      branches.push({
        kind: "pinyin",
        key: `pinyin:${key}`,
        syllable: written,
        cards: matched,
      });
  }

  return branches;
};

export type TTextPart = { text: string; hit: boolean };

/**
 * `pinyin` cut into parts, with the syllables whose tone-free form is `key`
 * marked as hits - for highlighting the shared sound. Works on spaced and
 * joined pinyin; the original spelling (tone marks included) is kept.
 */
export const pinyinParts = (
  pinyin: string,
  key: string | undefined,
): TTextPart[] => {
  if (!key || !pinyin) return [{ text: pinyin, hit: false }];
  const chars = Array.from(pinyin.normalize("NFC"));
  const hit = new Array<boolean>(chars.length).fill(false);

  // syllables never run across a separator, so match chunk by chunk
  const scan = (start: number, end: number) => {
    // tone-free letters, each remembering the character it came from
    let letters = "";
    const from: number[] = [];
    for (let i = start; i < end; i++)
      for (const l of plain(chars[i])) {
        letters += l;
        from.push(i);
      }
    for (const m of letters.matchAll(SYLLABLE)) {
      if (m[0] !== key) continue;
      const last = from[m.index + m[0].length - 1];
      for (let i = from[m.index]; i <= last; i++) hit[i] = true;
    }
  };
  let chunkStart = 0;
  chars.forEach((ch, i) => {
    if (/[\s'’-]/.test(ch)) {
      scan(chunkStart, i);
      chunkStart = i + 1;
    }
  });
  scan(chunkStart, chars.length);

  const parts: TTextPart[] = [];
  chars.forEach((ch, i) => {
    const last = parts[parts.length - 1];
    if (last && last.hit === hit[i]) last.text += ch;
    else parts.push({ text: ch, hit: hit[i] });
  });
  return parts;
};

/** The shared character or syllable key a branch is about. */
export const branchMatch = (branch: TRelationBranch | null | undefined) =>
  !branch
    ? {}
    : branch.kind === "char"
      ? { char: branch.char }
      : { syllable: branch.key.slice("pinyin:".length) };
