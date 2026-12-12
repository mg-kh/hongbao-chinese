import { type ClerkClient } from '@clerk/backend';
import { type PrismaClient, Role } from '@prisma/client';
import { ADMIN_USER_ID, seedAdminUser } from './user';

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
        .mockImplementation(({ data }: { data: { id: string } }) =>
          Promise.resolve({ id: data.id }),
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
      updateUserMetadata: jest.fn().mockResolvedValue({}),
    },
  };
  return {
    prisma,
    clerk,
    seed: () =>
      seedAdminUser(
        prisma as unknown as PrismaClient,
        clerk as unknown as ClerkClient,
        'admin@example.com',
      ),
  };
};

describe('seedAdminUser (L5)', () => {
  it('looks the clerkId up in Clerk instead of hard-coding it', async () => {
    const { prisma, clerk, seed } = setup([{ id: 'user_real' }], null);

    await expect(seed()).resolves.toBe(ADMIN_USER_ID);

    expect(clerk.users.getUserList).toHaveBeenCalledWith({
      emailAddress: ['admin@example.com'],
    });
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

  it('fixes the clerkId of an existing admin row (e.g. new Clerk instance)', async () => {
    const { prisma, seed } = setup([{ id: 'user_new' }], { id: 'u-existing' });

    await expect(seed()).resolves.toBe('u-existing');

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u-existing' },
      data: {
        clerkId: 'user_new',
        email: 'admin@example.com',
        role: Role.ADMIN,
        deletedAt: null,
      },
    });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('fails with a clear message when the admin has not signed up', async () => {
    const { prisma, seed } = setup([], null);

    await expect(seed()).rejects.toThrow('No Clerk user with email');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
