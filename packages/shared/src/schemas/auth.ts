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
