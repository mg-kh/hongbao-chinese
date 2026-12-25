import { isClerkAPIResponseError } from "@clerk/nextjs/errors";

/** The message Clerk gives for a failed call, e.g. "Password is incorrect." */
export const clerkErrorMessage = (error: unknown): string | undefined => {
  if (isClerkAPIResponseError(error)) {
    const first = error.errors[0];
    return first?.longMessage || first?.message;
  }
  return undefined;
};
