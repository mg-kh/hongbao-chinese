import { z } from "zod";
import { QuestionType } from "./enums.js";

/**
 * Question normalizing and grading, shared so the API grades exactly the way
 * the web app used to. Mock-test answers never leave the API: it sends
 * `toPlayableQuestion` output to learners and grades submissions with
 * `gradeAnswer`.
 */

// ---------- question shapes ----------

export type TRearrangeWord = { value: string; label: string };
export type TTrueOrFalseOption = { value: string; label: string };
export type TMultipleChoiceOption = { value: string; label: string };

/** One question block of a MULTIPLE_CHOICES item: its own prompt, options
 * and correct option id. */
export type TMultipleChoiceItem = {
  value: string;
  question: string;
  /** Custom number shown instead of the block position (blank = position). */
  number?: string;
  options: TMultipleChoiceOption[];
  answer: string;
};

/** MATCHING: one row of the question, answered with one of the letters in
 * `data.options` (e.g. "B"). */
export type TMatchingRow = {
  value: string;
  label: string;
  answer: string;
  /** Custom number shown instead of the row position (blank = position). */
  number?: string;
};

/** The `data` JSON the dashboard's question engine saves. */
export type TQuestionData = {
  /** Rich text (HTML) for MULTIPLE_CHOICES and TRUE_OR_FALSE. */
  question?: string;
  /** Rich text (HTML) for MULTIPLE_CHOICES; plain text for TRUE_OR_FALSE.
   * MATCHING stores bare letters (["A", "B", ...]); normalizeQuestion turns
   * them into `{ label: "A", value: "A" }`. */
  options?: Array<{ label: string; value: string }>;
  /** Always plain text, even when `options` is HTML. FILL_IN_THE_BLANK:
   * the text the learner has to type. */
  answer?: string;
  /** REARRANGE: the word bank (legacy questions store plain strings).
   * MATCHING: the rows, each with its correct letter.
   * MULTIPLE_CHOICES: the question blocks, each with its own options and
   * answer (legacy questions store one block flat on `data`). */
  questions?:
    string[] | TRearrangeWord[] | TMatchingRow[] | TMultipleChoiceItem[];
  /** REARRANGE: the word ids in their correct order (legacy: the words). */
  answers?: string[];
};

export type TGradableQuestion = {
  type: QuestionType | string;
  data: TQuestionData;
};

/** What the learner picked. Rearrange answers are an ordered list of word
 * ids; matching answers are one letter per row, in row order ("" = not
 * picked yet); multiple-choice answers are one option id per question block,
 * in block order; fill-in-the-blank answers are the typed text. */
export type TAnswer = string | string[] | undefined;

// ---------- legacy-shape normalizers ----------

/** Re-arrange questions store each word as `{ value: id, label: word }` and
 * the answer as the word ids in the correct order (like multiple choice).
 * Older questions stored plain word strings for both; this converts that
 * legacy shape, matching each answer word to an unused question word. */
export const normalizeRearrange = (
  questions: unknown[] = [],
  answers: unknown[] = [],
): { questions: TRearrangeWord[]; answers: string[] } => {
  const words: TRearrangeWord[] = questions.map((q, i) =>
    typeof q === "string"
      ? { value: `word-${i}`, label: q }
      : (q as TRearrangeWord),
  );

  const used = new Set<string>();
  const answerIds: string[] = [];
  answers.forEach((a) => {
    if (typeof a !== "string") return;
    const match =
      words.find((w) => w.value === a && !used.has(w.value)) ??
      words.find((w) => w.label === a && !used.has(w.value));
    if (match) {
      used.add(match.value);
      answerIds.push(match.value);
    }
  });

  return { questions: words, answers: answerIds };
};

/** Resolves an ordered list of word ids to their words. */
export const rearrangeLabels = (words: TRearrangeWord[], ids: string[] = []) =>
  ids.map((id) => words.find((w) => w.value === id)?.label ?? "");

/** True/false questions store options as `{ value: id, label }` and the answer
 * as the correct option's id, like multiple choice. Older questions stored
 * plain option strings and the answer as the option text; this converts that
 * legacy shape. `makeId` creates ids for legacy options - the editor passes
 * `nanoid` so they are saved as real ids; read-only callers can keep the
 * stable default. */
export const normalizeTrueOrFalse = (
  options: unknown[] = [],
  answer = "",
  makeId: (index: number) => string = (i) => `option-${i}`,
): { options: TTrueOrFalseOption[]; answer: string } => {
  const normalized = options.map((o, i) =>
    typeof o === "string"
      ? { label: o, value: makeId(i) }
      : (o as TTrueOrFalseOption),
  );
  const matched =
    normalized.find((o) => o.value === answer) ??
    normalized.find((o) => o.label === answer);
  return { options: normalized, answer: matched?.value ?? answer };
};

type TMultipleChoiceData = {
  question?: string;
  options?: unknown;
  answer?: string;
  questions?: unknown;
};

/** MULTIPLE_CHOICES stores a list of question blocks in `data.questions`.
 * Older questions stored a single block flat on `data` (`question`,
 * `options`, `answer`); this converts that legacy shape to a one-block list.
 * `makeId` creates the block id for legacy data - the editor passes `nanoid`
 * so it is saved as a real id; read-only callers can keep the stable default. */
export const normalizeMultipleChoice = (
  data: TMultipleChoiceData = {},
  makeId: () => string = () => "item-0",
): TMultipleChoiceItem[] => {
  if (Array.isArray(data.questions) && data.questions.length > 0) {
    return (data.questions as Partial<TMultipleChoiceItem>[]).map((q, i) => ({
      value: q.value ?? `item-${i}`,
      number: q.number ?? "",
      question: q.question ?? "",
      options: Array.isArray(q.options) ? q.options : [],
      answer: q.answer ?? "",
    }));
  }
  return [
    {
      value: makeId(),
      question: data.question ?? "",
      options: Array.isArray(data.options)
        ? (data.options as TMultipleChoiceOption[])
        : [],
      answer: data.answer ?? "",
    },
  ];
};

// ---------- helpers ----------

/** `options`/`question` are rich text (e.g. "<p>Mouse</p>") while `answer` is
 * always plain text, so tags need stripping before comparing the two. */
const stripHtml = (value: string) => value.replace(/<[^>]+>/g, "").trim();

/** FILL_IN_THE_BLANK: typed text made comparable - tags stripped, runs of
 * whitespace (incl. full-width spaces) collapsed, case folded. */
const normalizeTyped = (value: string) =>
  stripHtml(value).replace(/\s+/g, " ").toLowerCase();

/** Labels are shown as HTML, so escape anything that isn't trusted markup. */
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Re-arrange answers are word ids (like option values); resolves them to the
 * space-joined sentence. Comparing words rather than ids means two identical
 * words (e.g. two 的) placed in swapped slots still count as correct. */
const rearrangeSentence = (q: TGradableQuestion, ids: string[] = []) => {
  const { questions } = normalizeRearrange(q.data.questions, q.data.answers);
  return stripHtml(rearrangeLabels(questions, ids).join(" "));
};

/** The expected re-arrange answer's word ids (legacy word lists converted). */
const rearrangeAnswerIds = (q: TGradableQuestion) =>
  normalizeRearrange(q.data.questions, q.data.answers).answers;

/** MATCHING: the question's rows, in the order learners see them. */
export const matchingRows = (q: TGradableQuestion) =>
  (q.data.questions ?? []) as TMatchingRow[];

/** MATCHING: the number shown for a row, its custom number or else its
 * 1-based position. */
export const matchingRowNumber = (row: TMatchingRow | undefined, i: number) =>
  row?.number?.trim() || String(i + 1);

/** MATCHING: one letter per row, in row order (missing rows → ""). */
const matchingLetters = (q: TGradableQuestion, value: TAnswer) =>
  matchingRows(q).map((_, i) => (Array.isArray(value) ? (value[i] ?? "") : ""));

/** MATCHING display text: "1. B · 2. C · 3. -" (- for an unpicked row). */
const matchingLabel = (rows: TMatchingRow[], letters: string[]) =>
  letters
    .map((l, i) => `${matchingRowNumber(rows[i], i)}. ${escapeHtml(l) || "-"}`)
    .join(" · ");

/** MULTIPLE_CHOICES: the question blocks, in the order learners see them
 * (legacy single-question data is read as one block). */
export const multipleChoiceItems = (
  q: TGradableQuestion,
): TMultipleChoiceItem[] => normalizeMultipleChoice(q.data);

/** MULTIPLE_CHOICES: one picked option id per block, in block order
 * ("" = not picked yet). A bare string is a pick made before questions had
 * blocks, so it belongs to the first block. */
export const multipleChoicePicks = (q: TGradableQuestion, value: TAnswer) => {
  const picks = Array.isArray(value) ? value : value ? [value] : [];
  return multipleChoiceItems(q).map((_, i) => picks[i] ?? "");
};

/** A - B - C … for the option at `index`. */
const getOptionLetter = (index: number) => String.fromCharCode(65 + index);

/** MULTIPLE_CHOICES display text. One block shows the picked option's label
 * (as before blocks existed); several show letters: "1. B · 2. -". */
const multipleChoiceLabel = (q: TGradableQuestion, picks: string[]) => {
  const items = multipleChoiceItems(q);
  const only = items[0];
  if (items.length === 1 && only) {
    const option = only.options.find((o) => o.value === picks[0]);
    return option?.label ?? "";
  }
  return items
    .map((item, i) => {
      const at = item.options.findIndex((o) => o.value === picks[i]);
      return `${item.number?.trim() || i + 1}. ${at >= 0 ? getOptionLetter(at) : "-"}`;
    })
    .join(" · ");
};

/** Whether the learner gave any answer (a pick, at least one word, or at
 * least one matching row). */
export const isAnswerGiven = (value: TAnswer) =>
  Array.isArray(value) ? value.some(Boolean) : !!value?.trim();

/** An answer flattened to one comparable string - option codes for
 * single-choice, the resolved sentence for re-arrange, the letters for
 * matching. For grading, not display. */
const toValue = (q: TGradableQuestion, value: TAnswer) => {
  if (q.type === QuestionType.MATCHING) {
    const letters = matchingLetters(q, value);
    // Every row needs a pick before the answer can be right.
    return letters.every(Boolean) ? letters.join(",") : "";
  }
  if (q.type === QuestionType.FILL_IN_THE_BLANK) {
    return normalizeTyped(typeof value === "string" ? value : "");
  }
  if (q.type === QuestionType.MULTIPLE_CHOICES) {
    const picks = multipleChoicePicks(q, value);
    // Every block needs a pick before the answer can be right.
    return picks.every(Boolean) ? picks.join(",") : "";
  }
  return Array.isArray(value)
    ? rearrangeSentence(q, value)
    : stripHtml(value ?? "");
};

/** Resolves an answer to display text: a single-choice option's label
 * (options carry nanoid values, not words), the sentence for re-arrange, or
 * the per-row letters for matching.
 * May contain rich text (e.g. ruby) - render it as HTML. */
export const answerLabelOf = (q: TGradableQuestion, value: TAnswer) => {
  if (q.type === QuestionType.MATCHING) {
    return isAnswerGiven(value)
      ? matchingLabel(matchingRows(q), matchingLetters(q, value))
      : "";
  }
  if (q.type === QuestionType.FILL_IN_THE_BLANK) {
    return escapeHtml(typeof value === "string" ? value.trim() : "");
  }
  if (q.type === QuestionType.MULTIPLE_CHOICES) {
    return isAnswerGiven(value)
      ? multipleChoiceLabel(q, multipleChoicePicks(q, value))
      : "";
  }
  if (Array.isArray(value)) return rearrangeSentence(q, value);
  const option = (q.data.options || []).find((o) => o.value === value);
  return option?.label ?? escapeHtml(value ?? "");
};

/** The expected answer's raw value(s), for the correctness check. */
const correctValueOf = (q: TGradableQuestion) => {
  switch (q.type) {
    case QuestionType.REARRANGE:
      return rearrangeSentence(q, rearrangeAnswerIds(q));
    case QuestionType.MATCHING:
      return matchingRows(q)
        .map((r) => r.answer)
        .join(",");
    case QuestionType.FILL_IN_THE_BLANK:
      return normalizeTyped(q.data.answer ?? "");
    case QuestionType.MULTIPLE_CHOICES:
      return multipleChoiceItems(q)
        .map((item) => item.answer)
        .join(",");
    default:
      return stripHtml(q.data.answer ?? "");
  }
};

/** The expected answer as display text for the review screen. */
const correctLabelOf = (q: TGradableQuestion) => {
  switch (q.type) {
    case QuestionType.REARRANGE:
      return rearrangeSentence(q, rearrangeAnswerIds(q));
    case QuestionType.MATCHING:
      return matchingLabel(
        matchingRows(q),
        matchingRows(q).map((r) => r.answer),
      );
    case QuestionType.MULTIPLE_CHOICES:
      return multipleChoiceLabel(
        q,
        multipleChoiceItems(q).map((item) => item.answer),
      );
    default:
      return answerLabelOf(q, q.data.answer);
  }
};

// ---------- normalize / sanitize / grade ----------

/** Converts legacy data shapes to the id-based ones learners answer with:
 * true/false and re-arrange get option/word ids, multiple choice becomes a
 * block list, matching letters become `{ label, value }` options.
 * Grading must run on the same normalized question the learner saw. */
export const normalizeQuestion = <T extends TGradableQuestion>(q: T): T => {
  switch (q.type) {
    case QuestionType.TRUE_OR_FALSE:
      return {
        ...q,
        data: {
          ...q.data,
          ...normalizeTrueOrFalse(q.data.options, q.data.answer),
        },
      };
    case QuestionType.REARRANGE:
      return {
        ...q,
        data: {
          ...q.data,
          ...normalizeRearrange(q.data.questions, q.data.answers),
        },
      };
    case QuestionType.MULTIPLE_CHOICES:
      // Legacy single-question data becomes a one-block list.
      return { ...q, data: { ...q.data, questions: multipleChoiceItems(q) } };
    case QuestionType.MATCHING: {
      // Matching stores bare letters; give them the same { label, value }
      // shape as other options so the card can render them alike.
      const letters = (q.data.options ?? []) as unknown as Array<
        string | { label: string; value: string }
      >;
      return {
        ...q,
        data: {
          ...q.data,
          options: letters.map((l) =>
            typeof l === "string" ? { label: l, value: l } : l,
          ),
        },
      };
    }
    default:
      return q;
  }
};

/** A copy of `items` in random order (Fisher-Yates). */
const shuffled = <T>(items: T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
};

/** Word bank in an order that isn't the answer (when that's possible). */
const shuffledWordBank = (words: TRearrangeWord[], answerIds: string[]) => {
  const solved = answerIds.join("\u0000");
  // Distinct orders exist only with 2+ distinct words; a few tries is plenty.
  for (let tries = 0; tries < 5; tries++) {
    const order = shuffled(words);
    if (order.map((w) => w.value).join("\u0000") !== solved) return order;
  }
  return shuffled(words);
};

/**
 * The question as a learner may see it before submitting: normalized, with
 * every correct answer removed (`answer`, `answers`, each matching row's and
 * multiple-choice block's `answer`) and the re-arrange word bank shuffled.
 * Strip `explanation` separately - it isn't part of `data`.
 */
export const toPlayableQuestion = <T extends TGradableQuestion>(q: T): T => {
  const normalized = normalizeQuestion(q);
  const { answer: _answer, answers, ...data } = normalized.data;
  const playable: TQuestionData = data;

  switch (normalized.type) {
    case QuestionType.REARRANGE:
      playable.questions = shuffledWordBank(
        (data.questions ?? []) as TRearrangeWord[],
        answers ?? [],
      );
      break;
    case QuestionType.MATCHING:
      playable.questions = matchingRows(normalized).map((row) => ({
        ...row,
        answer: "",
      }));
      break;
    case QuestionType.MULTIPLE_CHOICES:
      playable.questions = multipleChoiceItems(normalized).map((item) => ({
        ...item,
        answer: "",
      }));
      break;
  }
  return { ...normalized, data: playable };
};

/** One sub question's grade: a matching row, a multiple-choice block, or
 * the whole question for single-answer types. */
export type TSubGrade = { isAnswered: boolean; isCorrect: boolean };

export type TAnswerGrade = {
  isAnswered: boolean;
  isCorrect: boolean;
  /** The expected answer as display text (may contain rich text). */
  correct: string;
  /** One entry per sub question, in order. Scores count these, so a
   * 5-row matching question is worth 5. */
  subs: TSubGrade[];
};

/** Grades each matching row / multiple-choice block on its own; other
 * types are one sub question graded as a whole. */
const subGradesOf = (
  q: TGradableQuestion,
  given: TAnswer,
  whole: TSubGrade,
): TSubGrade[] => {
  if (q.type === QuestionType.MATCHING) {
    const letters = matchingLetters(q, given);
    const rows = matchingRows(q).map((row, i) => ({
      isAnswered: !!letters[i],
      isCorrect: !!letters[i] && letters[i] === row.answer,
    }));
    return rows.length ? rows : [whole];
  }
  if (q.type === QuestionType.MULTIPLE_CHOICES) {
    const picks = multipleChoicePicks(q, given);
    return multipleChoiceItems(q).map((item, i) => ({
      isAnswered: !!picks[i],
      isCorrect: !!picks[i] && picks[i] === item.answer,
    }));
  }
  return [whole];
};

/** Grades one answer against the question's (full, unsanitized) data. */
export const gradeAnswer = (
  q: TGradableQuestion,
  given: TAnswer,
): TAnswerGrade => {
  const normalized = normalizeQuestion(q);
  const givenValue = toValue(normalized, given);
  const whole = {
    isAnswered: isAnswerGiven(given),
    isCorrect: !!givenValue && givenValue === correctValueOf(normalized),
  };
  return {
    ...whole,
    correct: correctLabelOf(normalized),
    subs: subGradesOf(normalized, given, whole),
  };
};

// ---------- submit payload ----------

const AnswerValueSchema = z.union([
  z.string().max(5000),
  z.array(z.string().max(1000)).max(500),
]);

/** Body of `POST learn/mock-test-detail/:id/quiz/:quizId/submit`. */
export const SubmitQuizAnswersSchema = z.object({
  /** questionId → the learner's answer (see TAnswer). */
  answers: z.record(z.string(), AnswerValueSchema),
});
export type SubmitQuizAnswersRequest = z.input<typeof SubmitQuizAnswersSchema>;

/** One graded question in the submit response. */
export type TQuizQuestionResult = TAnswerGrade & {
  questionId: string;
  explanation: string | null;
};

/** Response data of the submit endpoint. Nothing is stored. `score` and
 * `total` count sub questions (matching rows, multiple-choice blocks). */
export type TQuizSubmitResult = {
  score: number;
  total: number;
  results: TQuizQuestionResult[];
};
