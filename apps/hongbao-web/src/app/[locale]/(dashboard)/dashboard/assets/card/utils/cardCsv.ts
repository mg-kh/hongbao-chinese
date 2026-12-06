import { parseCsv, toCsvCell } from "@/utils/parseCsv";
import { CreateCardSchema, type CreateCardRequest } from "@repo/shared";

const CARD_COLUMNS = [
  "cnWord",
  "pinyin",
  "type",
  "meaningEn",
  "meaningMm",
] as const;
/** Fields of one numbered group: example1_chinese, phrase1_pinyin, ... */
const GROUP_FIELDS = ["chinese", "pinyin", "meaningEn", "meaningMm"] as const;
type TGroupField = (typeof GROUP_FIELDS)[number];
type TGroup = { n: number; values: Record<TGroupField, string> };

export type TCsvCardRow = {
  /** Line number in the CSV file (header is line 1). */
  line: number;
  cnWord: string;
  payload: Omit<CreateCardRequest, "flashcardId">;
  /** Validation problem; rows with an error are never sent. */
  error?: string;
};

const groupHeader = (
  prefix: "example" | "phrase",
  n: number,
  field: TGroupField,
) => `${prefix}${n}_${field}`;

export const buildCardCsvTemplate = () => {
  const header = [
    ...CARD_COLUMNS,
    ...[1, 2].flatMap((n) =>
      GROUP_FIELDS.map((f) => groupHeader("example", n, f)),
    ),
    ...[1, 2].flatMap((n) =>
      GROUP_FIELDS.map((f) => groupHeader("phrase", n, f)),
    ),
  ];
  const sample = [
    "你好",
    "nǐ hǎo",
    "phrase",
    "hello",
    "မင်္ဂလာပါ",
    "你好，老师！",
    "nǐ hǎo, lǎoshī!",
    "Hello, teacher!",
    "မင်္ဂလာပါ ဆရာ",
    "",
    "",
    "",
    "",
    "你好吗",
    "nǐ hǎo ma",
    "How are you?",
    "နေကောင်းလား",
    "",
    "",
    "",
    "",
  ];
  return [header, sample].map((r) => r.map(toCsvCell).join(",")).join("\r\n");
};

/**
 * Turn CSV text into card rows. Headers are matched case-insensitively.
 * Examples come from numbered column groups (example1_chinese,
 * example1_pinyin, example1_meaningEn, example1_meaningMm, example2_..., any
 * count); a group with every cell empty is skipped. Phrases work the same
 * way (phrase1_chinese, phrase1_pinyin, ...) but are optional.
 */
export const parseCardCsv = (text: string): TCsvCardRow[] => {
  const [headerRow, ...dataRows] = parseCsv(text);
  if (!headerRow) throw new Error("The CSV file is empty.");

  const index = new Map(
    headerRow.map((h, i) => [h.trim().toLowerCase(), i] as const),
  );
  const missing = CARD_COLUMNS.filter((c) => !index.has(c.toLowerCase()));
  if (missing.length) {
    throw new Error(`Missing column(s): ${missing.join(", ")}`);
  }

  const groupNumbers = (prefix: "example" | "phrase") =>
    Array.from(
      new Set(
        headerRow
          .map((h) => new RegExp(`^${prefix}(\\d+)_`, "i").exec(h.trim())?.[1])
          .filter((n): n is string => !!n)
          .map(Number),
      ),
    ).sort((a, b) => a - b);
  const exampleNumbers = groupNumbers("example");
  const phraseNumbers = groupNumbers("phrase");

  return dataRows.map((cells, i) => {
    const get = (column: string) =>
      (cells[index.get(column.toLowerCase()) ?? -1] ?? "").trim();

    const readGroups = (prefix: "example" | "phrase", numbers: number[]) =>
      numbers
        .map(
          (n): TGroup => ({
            n,
            values: Object.fromEntries(
              GROUP_FIELDS.map((f) => [f, get(groupHeader(prefix, n, f))]),
            ) as TGroup["values"],
          }),
        )
        .filter(({ values }) => Object.values(values).some(Boolean));
    const exampleUsage = readGroups("example", exampleNumbers);
    const phrases = readGroups("phrase", phraseNumbers);

    const payload = {
      cnWord: get("cnWord"),
      pinyin: get("pinyin"),
      type: get("type"),
      meaningEn: get("meaningEn"),
      meaningMm: get("meaningMm"),
      exampleUsage: exampleUsage.map(({ values }) => values),
      phrases: phrases.map(({ values }) => values),
    };

    return {
      line: i + 2,
      cnWord: payload.cnWord,
      payload,
      error: validateRow(payload, exampleUsage, phrases),
    };
  });
};

const validateRow = (
  payload: TCsvCardRow["payload"],
  examples: TGroup[],
  phrases: TGroup[],
): string | undefined => {
  const emptyColumns = CARD_COLUMNS.filter((c) => !payload[c]);
  if (emptyColumns.length) return `Empty: ${emptyColumns.join(", ")}`;

  // Same rule as the card drawer: at least one complete example.
  if (!examples.length) return "Needs at least one example";
  const partial = examples.find(({ values }) =>
    Object.values(values).some((v) => !v),
  );
  if (partial) return `Example ${partial.n} is incomplete`;

  // Phrases are optional, but one that is started must be complete.
  const partialPhrase = phrases.find(({ values }) =>
    Object.values(values).some((v) => !v),
  );
  if (partialPhrase) return `Phrase ${partialPhrase.n} is incomplete`;

  const result = CreateCardSchema.safeParse(payload);
  if (!result.success) {
    const issue = result.error.issues[0];
    return `${issue?.path.join(".") || "row"}: ${issue?.message}`;
  }
  return undefined;
};
