import { type ClerkClient } from '@clerk/backend';
import { Prisma, type PrismaClient, Role } from '@prisma/client';
import {
  ADMIN_USER_ID,
  DEFAULT_SEED_PASSWORD,
  type SeedUser,
  seedUser,
  seedUsers,
} from './user';

const ADMIN: SeedUser = {
  id: ADMIN_USER_ID,
  email: 'admin@example.com',
  role: Role.ADMIN,
  firstName: 'Admin',
};
const TEACHER: SeedUser = {
  email: 'teacher@example.com',
  role: Role.TEACHER,
  firstName: 'Teacher',
};

const setup = (
  clerkUsers: { id: string }[],
  existing: { id: string } | null,
) => {
  const prisma = {
    user: {
      findFirst: jest.fn().mockResolvedValue(existing),
      update: jest
        .fn()
        .mockImplementation(({ where }: { where: { id: string } }) =>
          Promise.resolve({ id: where.id }),
        ),
      create: jest
        .fn()
        .mockImplementation(({ data }: { data: { id?: string } }) =>
          Promise.resolve({ id: data.id ?? 'generated-id' }),
        ),
    },
  };
  const clerk = {
    users: {
      getUserList: jest.fn().mockResolvedValue({
        data: clerkUsers.map((u) => ({
          ...u,
          firstName: 'Admin',
          lastName: null,
        })),
      }),
      createUser: jest.fn().mockResolvedValue({
        id: 'user_created',
        firstName: 'New',
        lastName: null,
      }),
      updateUserMetadata: jest.fn().mockResolvedValue({}),
    },
  };
  return {
    prisma,
    clerk,
    seed: (user: SeedUser = ADMIN) =>
      seedUser(
        prisma as unknown as PrismaClient,
        clerk as unknown as ClerkClient,
        user,
      ),
  };
};

describe('seedUser', () => {
  const env = process.env;
  beforeEach(() => {
    process.env = { ...env };
    delete process.env.SEED_USER_PASSWORD;
    process.env.NODE_ENV = 'test';
  });
  afterAll(() => {
    process.env = env;
  });

  it('looks the clerkId up in Clerk instead of hard-coding it', async () => {
    const { prisma, clerk, seed } = setup([{ id: 'user_real' }], null);

    await expect(seed()).resolves.toBe(ADMIN_USER_ID);

    expect(clerk.users.getUserList).toHaveBeenCalledWith({
      emailAddress: ['admin@example.com'],
    });
    expect(clerk.users.createUser).not.toHaveBeenCalled();
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        id: ADMIN_USER_ID,
        clerkId: 'user_real',
        email: 'admin@example.com',
        role: Role.ADMIN,
      }) as object,
    });
    expect(clerk.users.updateUserMetadata).toHaveBeenCalledWith('user_real', {
      publicMetadata: { role: Role.ADMIN },
    });
  });

  it('fixes the clerkId and role of an existing row', async () => {
    const { prisma, seed } = setup([{ id: 'user_new' }], { id: 'u-existing' });

    await expect(seed(TEACHER)).resolves.toBe('u-existing');

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u-existing' },
      data: {
        clerkId: 'user_new',
        email: 'teacher@example.com',
        role: Role.TEACHER,
        deletedAt: null,
      },
    });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('creates the Clerk user with the seed password when missing', async () => {
    const { prisma, clerk, seed } = setup([], null);

    await expect(seed(TEACHER)).resolves.toBe('generated-id');

    expect(clerk.users.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        emailAddress: ['teacher@example.com'],
        password: DEFAULT_SEED_PASSWORD,
        publicMetadata: { role: Role.TEACHER },
      }),
    );
    expect(prisma.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        clerkId: 'user_created',
        role: Role.TEACHER,
      }) as object,
    });
  });

  it('refuses the default password in production', async () => {
    process.env.NODE_ENV = 'production';
    const { clerk, seed } = setup([], null);

    await expect(seed()).rejects.toThrow('SEED_USER_PASSWORD');
    expect(clerk.users.createUser).not.toHaveBeenCalled();
  });

  it('uses SEED_USER_PASSWORD when set', async () => {
    process.env.NODE_ENV = 'production';
    process.env.SEED_USER_PASSWORD = 'a-strong-secret';
    const { clerk, seed } = setup([], null);

    await seed();

    expect(clerk.users.createUser).toHaveBeenCalledWith(
      expect.objectContaining({ password: 'a-strong-secret' }),
    );
  });

  it('updates the row the webhook inserted during the race', async () => {
    const { prisma, seed } = setup([{ id: 'user_real' }], null);
    prisma.user.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'u-webhook' });
    prisma.user.create.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(seed()).resolves.toBe('u-webhook');
  });
});

describe('seedUsers', () => {
  it("returns the admin's id", async () => {
    const { prisma, clerk } = setup([{ id: 'user_real' }], null);

    await expect(
      seedUsers(
        prisma as unknown as PrismaClient,
        clerk as unknown as ClerkClient,
        [TEACHER, ADMIN],
      ),
    ).resolves.toBe(ADMIN_USER_ID);
  });
});
