import { type User as ClerkUser, type UserJSON } from '@clerk/backend';

export type ClerkProfile = {
  clerkId: string;
  email: string | undefined;
  /** Clerk has verified that the user owns `email`. */
  emailVerified: boolean;
  name: string;
  imageUrl: string | null;
};

type ProfileSource = {
  id: string;
  emails: { id: string; email: string; verified: boolean }[];
  primaryEmailId: string | null;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  hasImage: boolean;
  imageUrl: string;
};

/**
 * Maps a Clerk user to our profile fields. `imageUrl` is Clerk's proxied
 * avatar: for Google/other OAuth sign-ins it is the provider's profile
 * picture. When the user has no real picture (`hasImage: false`) Clerk
 * returns a generated placeholder, so we store null and let the UI show its
 * own fallback.
 */
const toProfile = (src: ProfileSource): ClerkProfile => {
  const primary =
    src.emails.find((e) => e.id === src.primaryEmailId) ?? src.emails[0];
  const email = primary?.email;
  const name =
    [src.firstName, src.lastName].filter(Boolean).join(' ').trim() ||
    src.username ||
    email?.split('@')[0] ||
    'User';
  return {
    clerkId: src.id,
    email,
    emailVerified: primary?.verified ?? false,
    name,
    imageUrl: src.hasImage ? src.imageUrl : null,
  };
};

/** From a webhook payload (snake_case JSON). */
export const profileFromUserJSON = (data: UserJSON): ClerkProfile =>
  toProfile({
    id: data.id,
    emails: (data.email_addresses ?? []).map((e) => ({
      id: e.id,
      email: e.email_address,
      verified: e.verification?.status === 'verified',
    })),
    primaryEmailId: data.primary_email_address_id,
    firstName: data.first_name,
    lastName: data.last_name,
    username: data.username,
    hasImage: data.has_image,
    imageUrl: data.image_url,
  });

/** From the Backend API client (`clerkClient.users.getUser`). */
export const profileFromClerkUser = (user: ClerkUser): ClerkProfile =>
  toProfile({
    id: user.id,
    emails: user.emailAddresses.map((e) => ({
      id: e.id,
      email: e.emailAddress,
      verified: e.verification?.status === 'verified',
    })),
    primaryEmailId: user.primaryEmailAddressId,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    hasImage: user.hasImage,
    imageUrl: user.imageUrl,
  });
