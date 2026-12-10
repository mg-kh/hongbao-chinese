import { z } from "zod";

// NOTE: `phinyin` (sic) is kept as-is: it is the key already persisted in
// users' IndexedDB drafts, renaming it would drop their saved pinyin.
const RowSchema = z.object({
  text: z.string().trim().min(1, "Enter a Chinese character or word"),
  // Required unless the pinyin row is hidden (checked on the whole form).
  phinyin: z.string().trim(),
  /** Part of speech (n, v, adj …). Optional; older drafts don't have it. */
  pos: z.string().nullish(),
});

const PageSchema = z.object({
  rows: z.array(RowSchema),
});

export const CreateHanziGridSchema = z
  .object({
    website_name: z.string().trim().min(1, "Required"),
    website_type: z.string().trim().min(1, "Required"),
    /** Removes the pinyin practice row from every block. */
    hide_pinyin: z.boolean(),
    pages: z.array(PageSchema),
  })
  .superRefine((data, ctx) => {
    if (data.hide_pinyin) return;
    data.pages.forEach((page, p) =>
      page.rows.forEach((row, r) => {
        if (!row.phinyin) {
          ctx.addIssue({
            code: "custom",
            message: "Enter the pinyin",
            path: ["pages", p, "rows", r, "phinyin"],
          });
        }
      }),
    );
  });
export type FormField = z.infer<typeof CreateHanziGridSchema>;
export type PageField = z.infer<typeof PageSchema>;
export type RowField = z.infer<typeof RowSchema>;

/** label is what the narrow input shows; description only appears in the list. */
export const PART_OF_SPEECH_OPTIONS = [
  { value: "n", label: "n", description: "noun" },
  { value: "v", label: "v", description: "verb" },
  { value: "adj", label: "adj", description: "adjective" },
  { value: "adv", label: "adv", description: "adverb" },
  { value: "pron", label: "pron", description: "pronoun" },
  { value: "num", label: "num", description: "numeral" },
  { value: "m", label: "m", description: "measure word" },
  { value: "prep", label: "prep", description: "preposition" },
  { value: "conj", label: "conj", description: "conjunction" },
  { value: "part", label: "part", description: "particle" },
];

const POS_VALUES = new Set(PART_OF_SPEECH_OPTIONS.map((o) => o.value));

/** Maps stored values from older drafts ("n.", "adj.") onto current options. */
export const normalizePos = (pos: string | null | undefined) => {
  const v = pos?.trim().replace(/\.$/, "").toLowerCase();
  return v && POS_VALUES.has(v) ? v : null;
};

export const emptyRow = (): RowField => ({ text: "", phinyin: "", pos: null });
export const emptyPage = (): PageField => ({ rows: [emptyRow()] });
