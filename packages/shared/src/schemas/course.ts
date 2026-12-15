import { z } from "zod";

export const CourseResourceSchema = z.object({
  title: z.string().trim().min(1).max(200),
  fileUrl: z.string().trim().url().max(2048),
  fileName: z.string().trim().max(255).nullish(),
});
export type CourseResourceRequest = z.input<typeof CourseResourceSchema>;

export const CreateCourseSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  descriptionDetail: z.string().nullish(),
  announcement: z.string().max(5000).nullish(),
  showAnnouncement: z.boolean().default(false),
  imageUrl: z.string().trim().url().max(2048).nullish(),
  includedAssets: z.array(z.string()),
  isFree: z.boolean().default(false),
  price: z.number().nonnegative().default(0).nullable().optional(),
  perTime: z.number().default(0).nullable().optional(),
  published: z.boolean().default(false),
  categoryId: z.string().min(1).nullable().optional(),
  /** Omit to leave resources unchanged; an array replaces them (in order). */
  resources: z.array(CourseResourceSchema).max(50).optional(),
});
export type CreateCourseRequest = z.input<typeof CreateCourseSchema>;
/** UpdateCourseDto currently reuses the create schema as-is. */
export type UpdateCourseRequest = CreateCourseRequest;
