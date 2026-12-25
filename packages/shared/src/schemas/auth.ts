import { z } from "zod";

/**
 * A Clerk user as our API stores it. Clerk can send users without an email
 * (e.g. phone-only sign-ups): those fail this schema and are not saved.
 * `emailVerified` decides whether an existing account with the same email
 * may be linked to this Clerk user, or the email changed.
 */
export const ValidateUserSchema = z.object({
  clerkId: z.string().min(1),
  email: z.string().trim().min(1),
  emailVerified: z.boolean().default(false),
  name: z.string().min(1),
  imageUrl: z.string().nullish(),
});
export type ValidateUserRequest = z.input<typeof ValidateUserSchema>;

/** Longest bio a user can save on their profile. */
export const MAX_BIO_LENGTH = 300;

/**
 * `PATCH me`: the signed-in user edits their own profile. Name and password
 * are changed in Clerk by the web app, the avatar through `POST me/avatar`.
 * This copies the name from Clerk and saves the bio, which is stored only
 * here. An empty bio clears it.
 */
export const UpdateMeSchema = z.object({
  bio: z
    .string()
    .trim()
    .max(MAX_BIO_LENGTH)
    .transform((v) => v || null)
    .nullish(),
});
export type UpdateMeRequest = z.input<typeof UpdateMeSchema>;

/** Largest profile picture a user can upload (`POST me/avatar`): 1 MB. */
export const MAX_AVATAR_BYTES = 1024 * 1024;

/** Image types accepted as a profile picture. */
export const AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
