import { z } from "zod";

export const courseResourceSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  fileUrl: z.string().min(1, "Upload a file"),
  fileName: z.string().nullable(),
});

export const courseFormSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  descriptionDetail: z.string(),
  announcement: z.string(),
  showAnnouncement: z.boolean(),
  imageUrl: z.string().nullable(),
  includedAssets: z
    .array(
      z.object({
        text: z.string().min(1),
      }),
    )
    .min(1),
  resources: z.array(courseResourceSchema),
  categoryId: z.string().min(1),
  isFree: z.boolean(),
  published: z.boolean(),
  createdAt: z.date(),
  price: z.number().min(0),
  perTime: z.number().min(1),
});
export type CourseFormField = z.infer<typeof courseFormSchema>;

export const emptyCourseResource =
  (): CourseFormField["resources"][number] => ({
    title: "",
    fileUrl: "",
    fileName: null,
  });
