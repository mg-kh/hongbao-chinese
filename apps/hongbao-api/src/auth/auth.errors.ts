/**
 * Clerk's data for this user can't become one of our users, and retrying
 * won't change that: e.g. no email address, or the email belongs to an
 * existing account but isn't verified. The webhook answers 200 so Clerk stops
 * retrying; AuthGuard answers 403.
 */
export class InvalidClerkUserError extends Error {
  constructor(
    readonly clerkId: string,
    reason: string,
  ) {
    super(`Clerk user ${clerkId} can't be saved: ${reason}`);
    this.name = 'InvalidClerkUserError';
  }
}
