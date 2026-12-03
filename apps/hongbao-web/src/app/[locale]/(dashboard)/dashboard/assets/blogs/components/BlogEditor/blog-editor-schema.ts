import { BLOG_SLUG_REGEX } from "@repo/shared";
import { z } from "zod";

// Media nodes the editor can save with no surrounding text.
const MEDIA_TAG = /<(img|audio|a)\b/i;

const hasContent = (html: string) =>
  MEDIA_TAG.test(html) ||
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim().length > 0;

export const BlogFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(200)
    .regex(
      BLOG_SLUG_REGEX,
      "Only lowercase letters, numbers and single hyphens",
    ),
  excerpt: z.string().trim().min(1, "Excerpt is required").max(500),
  categoryId: z.string().min(1, "Category is required"),
  subCategoryId: z.string().nullish(),
  content: z.string().refine(hasContent, "Content is required"),
  published: z.boolean(),
  audioUrl: z.string().url().nullish(),
});

export type BlogFormField = z.input<typeof BlogFormSchema>;

export const emptyBlogValues: BlogFormField = {
  title: "",
  slug: "",
  excerpt: "",
  categoryId: "",
  subCategoryId: null,
  content: "",
  published: false,
  audioUrl: null,
};
