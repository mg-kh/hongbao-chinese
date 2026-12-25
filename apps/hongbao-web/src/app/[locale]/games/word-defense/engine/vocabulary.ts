import type { TVocab } from "@/app/[locale]/games/word-defense/engine/types";
import type { TGameWord } from "@/app/[locale]/games/word-defense/hooks/useGameWords";

/** The meaning in the player's language, falling back to the other one. */
const meaningFor = (word: TGameWord, locale: string) => {
  const en = word.meaningEn?.trim() ?? "";
  const mm = word.meaningMm?.trim() ?? "";
  return locale === "mm" ? mm || en : en || mm;
};

/**
 * Turns `game-words` into game words: drops words with no hanzi or meaning,
 * and keeps one entry per hanzi so a word shared by two decks doesn't drop
 * twice as often.
 */
export const toVocab = (words: TGameWord[], locale: string): TVocab[] => {
  const seen = new Set<string>();
  const out: TVocab[] = [];
  words.forEach((word) => {
    const hanzi = word.cnWord?.trim();
    const meaning = meaningFor(word, locale);
    if (!hanzi || !meaning || seen.has(hanzi)) return;
    seen.add(hanzi);
    out.push({
      id: word.id,
      hanzi,
      pinyin: word.pinyin?.trim() ?? "",
      meaning,
      meaningEn: word.meaningEn?.trim() ?? "",
      meaningMm: word.meaningMm?.trim() ?? "",
    });
  });
  return out;
};
