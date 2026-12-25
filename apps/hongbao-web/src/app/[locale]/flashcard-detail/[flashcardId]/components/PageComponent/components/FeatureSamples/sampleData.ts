/**
 * Fixed demo content for the "What's inside" previews. Self-contained on
 * purpose: nothing here comes from the deck, the API or the profile
 * flashcard code, so the previews never change with real data.
 */

/** Tone number per syllable: 1-4, 5 = neutral. */
export type TSampleTone = 1 | 2 | 3 | 4 | 5;

export type TSampleSyllable = {
  hanzi: string;
  pinyin: string;
  tone: TSampleTone;
};

/** Tone colors, matching the app's flashcards. */
export const SAMPLE_TONE_CLASS: Record<TSampleTone, string> = {
  1: "text-red-600!",
  2: "text-orange-500!",
  3: "text-green-600!",
  4: "text-blue-600!",
  5: "text-gray-500!",
};

/** Small EN / MM language tag. */
export const SAMPLE_LANG_TAG =
  "inline-flex! h-4! shrink-0! items-center! rounded! bg-gray-100! px-1! text-[9px]! font-bold! tracking-wide! text-gray-500!";

export const SAMPLE_WORD = {
  word: "学生",
  syllables: [
    { hanzi: "学", pinyin: "xué", tone: 2 },
    { hanzi: "生", pinyin: "sheng", tone: 5 },
  ] as TSampleSyllable[],
  meaningEn: "student",
  meaningMm: "ကျောင်းသား",
};

export const SAMPLE_EXAMPLE = {
  /** Sentence split around the studied word, which gets highlighted. */
  before: "我是大",
  highlight: "学生",
  after: "。",
  pinyin: "wǒ shì dà xué sheng.",
  meaningEn: "I am a university student.",
  meaningMm: "ကျွန်တော်က တက္ကသိုလ်ကျောင်းသားပါ။",
};

export const SAMPLE_MEMO_CARD = {
  word: "学习",
  pinyin: "xué xí",
  meaningEn: "to study",
};

/** Rating buttons with fixed demo intervals. */
export const SAMPLE_MEMO_RATINGS = [
  { key: "again", interval: "now" },
  { key: "hard", interval: "4d" },
  { key: "good", interval: "8d" },
  { key: "easy", interval: "10d" },
] as const;

export type TSampleMapLeaf = { word: string; pinyin: string };

/** Flash Map demo: 学生 linked to words that share 学 or 生. */
export const SAMPLE_MAP = {
  center: { word: "学生", pinyin: "xué sheng" },
  hubs: [
    {
      char: "学",
      leaves: [
        { word: "学习", pinyin: "xué xí" },
        { word: "大学", pinyin: "dà xué" },
        { word: "学校", pinyin: "xué xiào" },
      ],
    },
    {
      char: "生",
      leaves: [
        { word: "医生", pinyin: "yī shēng" },
        { word: "生日", pinyin: "shēng rì" },
        { word: "先生", pinyin: "xiān sheng" },
      ],
    },
  ] as { char: string; leaves: TSampleMapLeaf[] }[],
};
