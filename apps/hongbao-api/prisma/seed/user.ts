import { type ClerkClient } from '@clerk/backend';
import { Prisma, PrismaClient, Role } from '@prisma/client';

export const ADMIN_USER_ID = '6e9b241c-1156-4014-aaad-dc13f6008f7c';

/** Password given to seed accounts created in Clerk (dev only). */
export const DEFAULT_SEED_PASSWORD = 'Me@hongbao123123t';

export type SeedUser = {
  email: string;
  role: Role;
  firstName: string;
  lastName?: string;
  /** Fixed database id; omit to let Prisma generate one. */
  id?: string;
};

export const SEED_USERS: SeedUser[] = [
  // "+clerk_test" emails are Clerk test addresses: in a development instance
  // no email is sent and the verification code is always 424242.
  {
    id: ADMIN_USER_ID,
    email: process.env.SEED_ADMIN_EMAIL ?? 'dev.kaunghtet+clerk_test@gmail.com',
    role: Role.ADMIN,
    firstName: 'Admin',
  },
  {
    email: 'teacher1+clerk_test@gmail.com',
    role: Role.TEACHER,
    firstName: 'Teacher',
  },
  {
    email: 'student1+clerk_test@gmail.com',
    role: Role.STUDENT,
    firstName: 'Student',
  },
];

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === 'P2002';

/**
 * Password for accounts the seed creates in Clerk. A known weak password is
 * fine locally but not in production: there SEED_USER_PASSWORD must be set.
 */
const seedPassword = () => {
  const fromEnv = process.env.SEED_USER_PASSWORD;
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Refusing to create Clerk users with the default seed password in ' +
        'production. Set SEED_USER_PASSWORD.',
    );
  }
  return DEFAULT_SEED_PASSWORD;
};

/**
 * Finds the Clerk user with this email in the instance of CLERK_SECRET_KEY,
 * or creates it (email verified, with the seed password). An existing Clerk
 * user keeps its password.
 */
async function findOrCreateClerkUser(clerk: ClerkClient, seed: SeedUser) {
  const { data } = await clerk.users.getUserList({
    emailAddress: [seed.email],
  });
  if (data[0]) return data[0];

  const created = await clerk.users.createUser({
    emailAddress: [seed.email],
    password: seedPassword(),
    firstName: seed.firstName,
    lastName: seed.lastName,
    publicMetadata: { role: seed.role },
  });
  console.log(`Created Clerk user ${seed.email} (${seed.role})`);
  return created;
}

/**
 * -----------------------
 * Seed user
 * -----------------------
 * Makes sure the user exists in Clerk and in our database with the given
 * role, and copies the role to Clerk's publicMetadata (the web app reads it
 * from the session). Safe to run again: it fixes a stale clerkId (e.g. after
 * changing the Clerk instance) and a changed role.
 */
export async function seedUser(
  prisma: PrismaClient,
  clerk: ClerkClient,
  seed: SeedUser,
): Promise<string> {
  const clerkUser = await findOrCreateClerkUser(clerk, seed);
  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
    seed.firstName;
  const data = {
    clerkId: clerkUser.id,
    email: seed.email,
    role: seed.role,
    deletedAt: null,
  };

  // The user may already have a row (signed up before, or the user.created
  // webhook for the account we just made), so match by email or clerkId.
  const upsert = async () => {
    const or: Prisma.UserWhereInput[] = [
      { email: seed.email },
      { clerkId: clerkUser.id },
    ];
    if (seed.id) or.push({ id: seed.id });
    const existing = await prisma.user.findFirst({
      where: { OR: or },
      select: { id: true },
    });
    return existing
      ? prisma.user.update({ where: { id: existing.id }, data })
      : prisma.user.create({ data: { id: seed.id, name, ...data } });
  };

  let user: { id: string };
  try {
    user = await upsert();
  } catch (error) {
    // The webhook inserted the row between our lookup and insert: update it.
    if (!isUniqueViolation(error)) throw error;
    user = await upsert();
  }

  await clerk.users.updateUserMetadata(clerkUser.id, {
    publicMetadata: { role: seed.role },
  });

  return user.id;
}

/** Seeds SEED_USERS and returns the admin's database id. */
export async function seedUsers(
  prisma: PrismaClient,
  clerk: ClerkClient,
  users: SeedUser[] = SEED_USERS,
): Promise<string> {
  let adminId: string | undefined;
  for (const seed of users) {
    const id = await seedUser(prisma, clerk, seed);
    if (seed.role === Role.ADMIN) adminId ??= id;
  }
  if (!adminId) throw new Error('SEED_USERS has no ADMIN user');
  return adminId;
}
