import { z } from "zod";
import { JsonSchema, PaginationQuerySchema } from "../common.js";
import { QuestionType } from "../enums.js";

/** Daily lessons are kept light: only these question types. */
export const DAILY_LESSON_QUESTION_TYPES = [
  QuestionType.MULTIPLE_CHOICES,
  QuestionType.TRUE_OR_FALSE,
] as const;

const DailyLessonBaseSchema = z.object({
  type: z.enum(DAILY_LESSON_QUESTION_TYPES),
  title: z.string().trim().max(500),
  // Same `data` JSON the dashboard's question engine saves for quizzes.
  data: JsonSchema,
  isActive: z.boolean(),
});

export const CreateDailyLessonSchema = DailyLessonBaseSchema.extend({
  isActive: DailyLessonBaseSchema.shape.isActive.default(true),
});
export type CreateDailyLessonRequest = z.input<typeof CreateDailyLessonSchema>;

// Built from the base (no defaults) so a PATCH never resets omitted fields.
export const UpdateDailyLessonSchema = DailyLessonBaseSchema.partial();
export type UpdateDailyLessonRequest = z.input<typeof UpdateDailyLessonSchema>;

/** `GET daily-lesson/random?exclude=<id>` - skip the question just shown. */
export const RandomDailyLessonQuerySchema = z.object({
  exclude: z.string().max(100).optional(),
});
export type RandomDailyLessonQuery = z.input<
  typeof RandomDailyLessonQuerySchema
>;

/** `GET dashboard/daily-lesson?page=&limit=` - the dashboard list. */
export const FilterDailyLessonSchema = PaginationQuerySchema;
export type FilterDailyLessonQuery = z.input<typeof FilterDailyLessonSchema>;
