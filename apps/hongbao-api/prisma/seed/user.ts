import { type ClerkClient } from '@clerk/backend';
import { PrismaClient, Role } from '@prisma/client';

export const ADMIN_USER_ID = '6e9b241c-1156-4014-aaad-dc13f6008f7c';

/** Used when SEED_ADMIN_EMAIL isn't set. */
export const DEFAULT_ADMIN_EMAIL = 'dev.kaunghtet@gmail.com';

/**
 * -----------------------
 * Admin User
 * -----------------------
 * The admin's clerkId isn't hard-coded: it is looked up in the Clerk
 * instance of CLERK_SECRET_KEY by email (SEED_ADMIN_EMAIL), so seeding works
 * for dev and production instances alike. Sign up in the web app with that
 * email first. The role is also written to Clerk, which the web app reads.
 * Running the seed again fixes a stale clerkId (e.g. after changing the
 * Clerk instance).
 */
export async function seedAdminUser(
  prisma: PrismaClient,
  clerk: ClerkClient,
  email: string = process.env.SEED_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL,
): Promise<string> {
  const { data: clerkUsers } = await clerk.users.getUserList({
    emailAddress: [email],
  });
  const clerkUser = clerkUsers[0];
  if (!clerkUser) {
    throw new Error(
      `No Clerk user with email ${email}. Sign up in the web app with it first ` +
        `(same Clerk instance as CLERK_SECRET_KEY), or set SEED_ADMIN_EMAIL.`,
    );
  }

  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
    'Admin';
  // The admin may already have signed up (row created by the webhook with
  // another id), so match by email or clerkId before falling back to the id.
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { clerkId: clerkUser.id }, { id: ADMIN_USER_ID }],
    },
    select: { id: true },
  });
  const data = {
    clerkId: clerkUser.id,
    email,
    role: Role.ADMIN,
    deletedAt: null,
  };
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data })
    : await prisma.user.create({ data: { id: ADMIN_USER_ID, name, ...data } });

  await clerk.users.updateUserMetadata(clerkUser.id, {
    publicMetadata: { role: Role.ADMIN },
  });

  return user.id;
}
