import { FieldErrors } from "react-hook-form";
import { z } from "zod";
import { QuestionType } from "@repo/shared";
import { nanoid } from "nanoid";

/** One question block of a multiple-choice item. */
const MultipleChoiceItemSchema = z.object({
  value: z.nanoid(),
  // Optional custom number shown instead of the block position, e.g. "41".
  number: z.string().trim().max(10, "Keep the number short").optional(),
  question: z.string(), // Nice ---- meet you
  options: z
    .array(
      z.object({
        value: z.nanoid(),
        label: z.string(),
      }),
    )
    .min(2, "Add at least 2 options to every question"), // a.) to b.) in c.)or d.)up
  answer: z.nanoid("Choose the correct answer for every question"), // id of the correct option
});

const MultipleChoiceSchema = z.object({
  type: z.literal(QuestionType.MULTIPLE_CHOICES),
  title: z.string(), // Choose the correct answer
  data: z.object({
    question: z.string().optional(), // optional shared prompt shown above the blocks
    // Each block is its own question + options + answer.
    questions: z
      .array(MultipleChoiceItemSchema)
      .min(1, "Add at least one question"),
  }),
});
const RearrangeSchema = z.object({
  type: z.literal(QuestionType.REARRANGE),
  title: z.string(), // Re-arrange to get the correct answer
  data: z.object({
    question: z.string().optional(), // optional prompt shown above the word bank
    questions: z.array(
      z.object({
        value: z.string(),
        label: z.string(),
      }),
    ), // [{ value: id, label: 'nice' }, ...] in the order learners see them
    answers: z.array(z.string()), // word ids in the correct order
  }),
});
const TrueOrFalseSchema = z.object({
  type: z.literal(QuestionType.TRUE_OR_FALSE),
  title: z.string(),
  data: z.object({
    question: z.string(),
    options: z
      .array(
        z.object({
          value: z.nanoid(),
          label: z.string().min(1, "Option can't be empty"),
        }),
      )
      .min(2, "Add the True and False options"), // [{ value: id, label: "True" }, { value: id, label: "False" }]
    answer: z.nanoid("Choose the correct answer"), // id of the correct option
  }),
});

/** Letter for the option at `index`: 0 → "A", 1 → "B", ... */
export const getMatchingLetter = (index: number) =>
  String.fromCharCode(65 + index);
/** A new matching question starts with options A–D. */
const MATCHING_INITIAL_OPTIONS = 4;
export const MATCHING_MIN_OPTIONS = 2;
export const MATCHING_MAX_OPTIONS = 26; // A–Z
/** How many rows a new matching question starts with. */
const MATCHING_INITIAL_QUESTIONS = 5;

const MatchingSchema = z.object({
  type: z.literal(QuestionType.MATCHING),
  title: z.string(), // Match each sentence with the correct option
  data: z
    .object({
      question: z.string(), // shared prompt, e.g. the A–D pictures / passage
      options: z
        .array(z.string())
        .min(
          MATCHING_MIN_OPTIONS,
          `Add at least ${MATCHING_MIN_OPTIONS} options`,
        )
        .max(MATCHING_MAX_OPTIONS), // ["A", "B", "C", "D"]
      questions: z
        .array(
          z.object({
            value: z.nanoid(),
            // Optional custom number shown instead of the row position, e.g. "41".
            number: z
              .string()
              .trim()
              .max(10, "Keep the number short")
              .optional(),
            label: z.string().min(1, "Question can't be empty"),
            answer: z.string().min(1, "Choose an answer for every question"),
          }),
        )
        .min(1, "Add at least one question"), // [{ value: id, label: "...", answer: "B" }, ...]
    })
    .superRefine(({ options, questions }, ctx) => {
      // An answer must point at an option that still exists.
      questions.forEach((q, i) => {
        if (q.answer && !options.includes(q.answer)) {
          ctx.addIssue({
            code: "custom",
            path: ["questions", i, "answer"],
            message: "Choose an answer for every question",
          });
        }
      });
    }),
});

const FillInTheBlankSchema = z.object({
  type: z.literal(QuestionType.FILL_IN_THE_BLANK),
  title: z.string(), // Fill in the blank
  data: z.object({
    question: z.string(), // 我____学生。
    answer: z.string().trim().min(1, "Type the correct answer"), // 是
  }),
});

export const QuizSchema = z.discriminatedUnion("type", [
  MultipleChoiceSchema,
  TrueOrFalseSchema,
  RearrangeSchema,
  MatchingSchema,
  FillInTheBlankSchema,
]);
export type QuizFormField = z.infer<typeof QuizSchema>;
export type QuizMultipleChoiceItem = z.infer<typeof MultipleChoiceItemSchema>;
export type QuizMatchingQuestion = z.infer<
  typeof MatchingSchema
>["data"]["questions"][number];

const REARRANGE_INITIAL_SLOTS = 4;

/** The fixed True / False options, each with its own id. */
export const getTrueOrFalseOptions = () =>
  ["True", "False"].map((label) => ({ value: nanoid(), label }));

/** One blank multiple-choice question block (options are added from its
 * "Add options" button). */
export const getEmptyMultipleChoiceItem = (): QuizMultipleChoiceItem => ({
  value: nanoid(),
  // Blank = show the block position (Q1, Q2...).
  number: "",
  question: "",
  options: [],
  // Blank until an option is marked correct; validation rejects it on submit.
  answer: "",
});

/** One blank matching row. */
export const getEmptyMatchingQuestion = () => ({
  value: nanoid(),
  // Blank = show the row position (1, 2, 3...).
  number: "",
  label: "",
  // Blank until a letter is checked; validation rejects it on submit.
  answer: "",
});

/** The options a new matching question starts with: A, B, C, D. */
export const getEmptyMatchingOptions = () =>
  Array.from({ length: MATCHING_INITIAL_OPTIONS }, (_, i) =>
    getMatchingLetter(i),
  );

/** The blank rows a new matching question starts with. */
export const getEmptyMatchingQuestions = () =>
  Array.from({ length: MATCHING_INITIAL_QUESTIONS }, getEmptyMatchingQuestion);

/** Blank form values for a question type. Switching type resets to these so
 * every field is defined (an untouched `undefined` field fails validation). */
export const getEmptyValues = (type: QuestionType): QuizFormField => {
  switch (type) {
    case QuestionType.REARRANGE:
      return {
        type,
        title: "Re-arrange to get the correct answer",
        // Start with 4 empty word slots; answers fill in as words are typed.
        data: {
          question: "",
          questions: Array.from({ length: REARRANGE_INITIAL_SLOTS }, () => ({
            value: nanoid(),
            label: "",
          })),
          answers: [],
        },
      };
    case QuestionType.TRUE_OR_FALSE:
      return {
        type,
        title: "Choose true or false",
        data: { question: "", options: getTrueOrFalseOptions(), answer: "" },
      };
    case QuestionType.MATCHING:
      return {
        type,
        title: "Match each sentence with the correct option",
        data: {
          question: "",
          options: getEmptyMatchingOptions(),
          questions: getEmptyMatchingQuestions(),
        },
      };
    case QuestionType.FILL_IN_THE_BLANK:
      return {
        type,
        title: "Fill in the blank",
        data: { question: "", answer: "" },
      };
    default:
      return {
        type: QuestionType.MULTIPLE_CHOICES,
        title: "Choose the correct answer",
        data: { question: "", questions: [getEmptyMultipleChoiceItem()] },
      };
  }
};

/** First validation message in a (possibly nested) errors object, so a failed
 * submit can tell the user what's missing instead of silently doing nothing. */
export const getFirstErrorMessage = (
  errors: FieldErrors | undefined,
): string | undefined => {
  if (!errors || typeof errors !== "object") return undefined;
  if (typeof errors.message === "string" && errors.message) {
    return errors.message;
  }
  for (const [key, value] of Object.entries(errors)) {
    if (key === "ref") continue;
    const message = getFirstErrorMessage(value as FieldErrors);
    if (message) return message;
  }
  return undefined;
};
