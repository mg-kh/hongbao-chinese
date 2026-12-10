/** Kept free of hanzi-writer so the PDF code (incl. its Web Worker) can use it. */
export type StrokeMap = Record<string, string[]>;

const HAN = /\p{Script=Han}/u;

/** Unique Han characters of a string, in order (skips spaces, latin, punctuation). */
export const hanChars = (text: string | undefined): string[] =>
  Array.from(new Set(Array.from(text ?? "").filter((c) => HAN.test(c))));
