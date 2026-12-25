import { type ClerkClient } from '@clerk/backend';
import { BadRequestException } from '@nestjs/common';
import { Prisma, Role, type User } from '@prisma/client';
import sharp from 'sharp';
import { type PrismaService } from '../prisma/prisma.service';
import { InvalidClerkUserError } from './auth.errors';
import { AuthService } from './auth.service';
import { type ClerkProfile } from './clerk-profile';

const dbUser: User = {
  id: 'u1',
  name: 'Mya Mya',
  clerkId: 'user_1',
  email: 'mya@example.com',
  role: Role.STUDENT,
  createdAt: new Date(),
  imageUrl: null,
  bio: null,
  deletedAt: null,
};

const profile = (over: Partial<ClerkProfile> = {}): ClerkProfile => ({
  clerkId: 'user_1',
  email: 'mya@example.com',
  emailVerified: true,
  name: 'Mya Mya',
  imageUrl: null,
  ...over,
});

const clerkUser = (
  publicMetadata: Record<string, unknown> = {},
  verified = true,
) => ({
  id: 'user_1',
  emailAddresses: [
    {
      id: 'e1',
      emailAddress: 'mya@example.com',
      verification: { status: verified ? 'verified' : 'unverified' },
    },
  ],
  primaryEmailAddressId: 'e1',
  firstName: 'Mya',
  lastName: 'Mya',
  username: null,
  hasImage: false,
  imageUrl: 'https://img.clerk.com/placeholder',
  publicMetadata,
});

const uniqueViolation = () =>
  new Prisma.PrismaClientKnownRequestError('unique', {
    code: 'P2002',
    clientVersion: 'test',
  });

const setup = () => {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(dbUser),
      update: jest
        .fn()
        .mockImplementation(
          ({ where, data }: { where: { id: string }; data: Partial<User> }) =>
            Promise.resolve({ ...dbUser, id: where.id, ...data }),
        ),
    },
    fcmToken: { deleteMany: jest.fn().mockReturnValue('deleteTokens') },
    $transaction: jest.fn().mockResolvedValue([]),
  };
  const clerk = {
    users: {
      getUser: jest.fn().mockResolvedValue(clerkUser()),
      updateUserMetadata: jest.fn().mockResolvedValue({}),
      updateUserProfileImage: jest.fn().mockResolvedValue({
        ...clerkUser(),
        hasImage: true,
        imageUrl: 'https://img.clerk.com/avatar',
      }),
      deleteUserProfileImage: jest.fn().mockResolvedValue(clerkUser()),
    },
  };
  const service = new AuthService(
    prisma as unknown as PrismaService,
    clerk as unknown as ClerkClient,
  );
  /** findUnique answers: by clerkId first, then by email. */
  const findsByClerkIdThenEmail = (
    byClerkId: User | null,
    byEmail: User | null,
  ) =>
    prisma.user.findUnique.mockImplementation(
      ({ where }: { where: { clerkId?: string; email?: string } }) =>
        Promise.resolve(where.clerkId ? byClerkId : byEmail),
    );
  return { prisma, clerk, service, findsByClerkIdThenEmail };
};

describe('AuthService.provisionFromClerk (H1)', () => {
  it('creates the user from Clerk and copies the role to Clerk', async () => {
    const { prisma, clerk, service } = setup();

    await expect(service.provisionFromClerk('user_1')).resolves.toBe(dbUser);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        clerkId: 'user_1',
        email: 'mya@example.com',
        name: 'Mya Mya',
        imageUrl: null,
        role: Role.STUDENT,
      },
    });
    expect(clerk.users.updateUserMetadata).toHaveBeenCalledWith('user_1', {
      publicMetadata: { role: Role.STUDENT },
    });
  });

  it('skips the Clerk write when Clerk already has the role', async () => {
    const { clerk, service } = setup();
    clerk.users.getUser.mockResolvedValue(clerkUser({ role: Role.STUDENT }));

    await service.provisionFromClerk('user_1');

    expect(clerk.users.updateUserMetadata).not.toHaveBeenCalled();
  });

  it('still returns the user when copying the role to Clerk fails', async () => {
    const { clerk, service } = setup();
    clerk.users.updateUserMetadata.mockRejectedValue(new Error('clerk down'));

    await expect(service.provisionFromClerk('user_1')).resolves.toBe(dbUser);
  });

  it('shares one lookup and insert between parallel calls', async () => {
    const { prisma, clerk, service } = setup();

    const [a, b] = await Promise.all([
      service.provisionFromClerk('user_1'),
      service.provisionFromClerk('user_1'),
    ]);

    expect(a).toBe(dbUser);
    expect(b).toBe(dbUser);
    expect(clerk.users.getUser).toHaveBeenCalledTimes(1);
    expect(prisma.user.create).toHaveBeenCalledTimes(1);
  });

  it('reads the existing row when the webhook created it first', async () => {
    const { prisma, service } = setup();
    prisma.user.create.mockRejectedValue(uniqueViolation());
    prisma.user.findUnique
      .mockResolvedValueOnce(null) // by clerkId, before insert
      .mockResolvedValueOnce(null) // by email, before insert
      .mockResolvedValueOnce(dbUser); // by clerkId, after the conflict

    await expect(service.provisionFromClerk('user_1')).resolves.toBe(dbUser);
  });
});

describe('AuthService.ensureUser: missing data (H4)', () => {
  it('rejects a Clerk user without an email, without touching the database', async () => {
    const { prisma, clerk, service } = setup();
    clerk.users.getUser.mockResolvedValue({
      ...clerkUser(),
      emailAddresses: [],
    });

    const result = service.provisionFromClerk('user_1');

    await expect(result).rejects.toBeInstanceOf(InvalidClerkUserError);
    await expect(result).rejects.toThrow('email');
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('rejects a blank email', async () => {
    const { service } = setup();

    await expect(
      service.ensureUser(profile({ email: '  ' }), undefined),
    ).rejects.toBeInstanceOf(InvalidClerkUserError);
  });

  it('throws when copying the role to Clerk fails, so the webhook retries', async () => {
    const { clerk, service } = setup();
    clerk.users.updateUserMetadata.mockRejectedValue(new Error('clerk down'));

    await expect(service.ensureUser(profile(), undefined)).rejects.toThrow(
      'clerk down',
    );
  });
});

describe('AuthService.validateUser: linking by email (H3)', () => {
  const oldAccount: User = { ...dbUser, id: 'u-old', clerkId: 'user_old' };

  it('moves an existing account to the new clerkId when the email is verified', async () => {
    const { prisma, service, findsByClerkIdThenEmail } = setup();
    findsByClerkIdThenEmail(null, oldAccount);

    const user = await service.validateUser({
      clerkId: 'user_new',
      email: 'mya@example.com',
      emailVerified: true,
      name: 'Mya',
      imageUrl: null,
    });

    // Same row (same id), so purchases and enrollments stay with it.
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u-old' },
      data: {
        clerkId: 'user_new',
        name: 'Mya',
        imageUrl: null,
        deletedAt: null,
      },
    });
    expect(user.id).toBe('u-old');
    expect(user.clerkId).toBe('user_new');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('restores a soft-deleted account when its owner signs up again', async () => {
    const { prisma, service, findsByClerkIdThenEmail } = setup();
    findsByClerkIdThenEmail(null, { ...oldAccount, deletedAt: new Date() });

    const user = await service.validateUser({
      clerkId: 'user_new',
      email: 'mya@example.com',
      emailVerified: true,
      name: 'Mya',
      imageUrl: null,
    });

    expect(user.deletedAt).toBeNull();
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
  });

  it('refuses to link when the email is not verified (account takeover)', async () => {
    const { prisma, service, findsByClerkIdThenEmail } = setup();
    findsByClerkIdThenEmail(null, oldAccount);

    await expect(
      service.validateUser({
        clerkId: 'user_attacker',
        email: 'mya@example.com',
        emailVerified: false,
        name: 'Not Mya',
        imageUrl: null,
      }),
    ).rejects.toBeInstanceOf(InvalidClerkUserError);
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('links by email when it loses an insert race to the same email', async () => {
    const { prisma, service } = setup();
    prisma.user.create.mockRejectedValue(uniqueViolation());
    prisma.user.findUnique
      .mockResolvedValueOnce(null) // by clerkId
      .mockResolvedValueOnce(null) // by email
      .mockResolvedValueOnce(null) // by clerkId, after the conflict
      .mockResolvedValueOnce(oldAccount); // by email, after the conflict

    const user = await service.validateUser({
      clerkId: 'user_new',
      email: 'mya@example.com',
      emailVerified: true,
      name: 'Mya',
      imageUrl: null,
    });

    expect(user.clerkId).toBe('user_new');
  });
});

describe('AuthService.syncProfile: email changes (M3)', () => {
  it('saves a verified new email', async () => {
    const { prisma, service } = setup();

    const user = await service.syncProfile(dbUser, {
      email: 'new@example.com',
      emailVerified: true,
    });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { email: 'new@example.com' },
    });
    expect(user.email).toBe('new@example.com');
  });

  it('ignores an unverified new email', async () => {
    const { prisma, service } = setup();

    const user = await service.syncProfile(dbUser, {
      email: 'new@example.com',
      emailVerified: false,
    });

    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(user.email).toBe('mya@example.com');
  });

  it('keeps the old email when another account already uses the new one', async () => {
    const { prisma, service } = setup();
    prisma.user.update.mockRejectedValueOnce(uniqueViolation());

    const user = await service.syncProfile(dbUser, {
      name: 'Mya Two',
      email: 'taken@example.com',
      emailVerified: true,
    });

    expect(prisma.user.update).toHaveBeenLastCalledWith({
      where: { id: 'u1' },
      data: { name: 'Mya Two' },
    });
    expect(user.email).toBe('mya@example.com');
    expect(user.name).toBe('Mya Two');
  });

  it('does not write when nothing changed', async () => {
    const { prisma, service } = setup();

    await service.syncProfile(dbUser, {
      name: dbUser.name,
      imageUrl: null,
      email: dbUser.email,
      emailVerified: true,
    });

    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});

describe('AuthService.deactivateUser (M2)', () => {
  it('soft-deletes the user and removes their push tokens', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue(dbUser);

    await expect(service.deactivateUser('user_1')).resolves.toBe(true);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { deletedAt: expect.any(Date) as Date },
    });
    expect(prisma.fcmToken.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'u1' },
    });
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it('does nothing for an unknown or already deleted user', async () => {
    const { prisma, service } = setup();

    await expect(service.deactivateUser('user_x')).resolves.toBe(false);
    prisma.user.findUnique.mockResolvedValue({
      ...dbUser,
      deletedAt: new Date(),
    });
    await expect(service.deactivateUser('user_1')).resolves.toBe(false);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});

describe('AuthService role sync (M1)', () => {
  it('syncRoleToClerk copies the role when Clerk has none or another one', async () => {
    const { clerk, service } = setup();

    await service.syncRoleToClerk(dbUser);
    clerk.users.getUser.mockResolvedValue(clerkUser({ role: Role.ADMIN }));
    await service.syncRoleToClerk(dbUser);

    expect(clerk.users.updateUserMetadata).toHaveBeenCalledTimes(2);
    expect(clerk.users.updateUserMetadata).toHaveBeenCalledWith('user_1', {
      publicMetadata: { role: Role.STUDENT },
    });
  });

  it('syncRoleToClerk does nothing when Clerk already has the role', async () => {
    const { clerk, service } = setup();
    clerk.users.getUser.mockResolvedValue(clerkUser({ role: Role.STUDENT }));

    await service.syncRoleToClerk(dbUser);

    expect(clerk.users.updateUserMetadata).not.toHaveBeenCalled();
  });

  it('repairRoleDrift does nothing when the token role matches', () => {
    const { clerk, service } = setup();

    service.repairRoleDrift(dbUser, Role.STUDENT);

    expect(clerk.users.getUser).not.toHaveBeenCalled();
  });

  it('repairRoleDrift copies our role to Clerk at most once a minute', async () => {
    const { clerk, service } = setup();
    clerk.users.getUser.mockResolvedValue(clerkUser({ role: Role.ADMIN }));

    service.repairRoleDrift(dbUser, Role.ADMIN);
    service.repairRoleDrift(dbUser, Role.ADMIN);
    await new Promise((resolve) => setImmediate(resolve));

    expect(clerk.users.getUser).toHaveBeenCalledTimes(1);
    expect(clerk.users.updateUserMetadata).toHaveBeenCalledWith('user_1', {
      publicMetadata: { role: Role.STUDENT },
    });
  });

  it('repairRoleDrift never throws when Clerk fails', async () => {
    const { clerk, service } = setup();
    clerk.users.getUser.mockRejectedValue(new Error('clerk down'));

    expect(() => service.repairRoleDrift(dbUser, undefined)).not.toThrow();
    await new Promise((resolve) => setImmediate(resolve));
  });

  it('updateMe copies the new name and avatar from Clerk and saves the bio', async () => {
    const { prisma, clerk, service } = setup();
    clerk.users.getUser.mockResolvedValue({
      ...clerkUser(),
      firstName: 'Aung',
      lastName: null,
      hasImage: true,
      imageUrl: 'https://img.clerk.com/new',
    });

    const result = await service.updateMe(dbUser, { bio: 'Learning HSK 3' });

    expect(prisma.user.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'u1' },
      data: { name: 'Aung', imageUrl: 'https://img.clerk.com/new' },
    });
    expect(prisma.user.update).toHaveBeenLastCalledWith({
      where: { id: 'u1' },
      data: { bio: 'Learning HSK 3' },
    });
    expect(result.bio).toBe('Learning HSK 3');
  });

  it('updateMe leaves the bio alone when none is sent or it is unchanged', async () => {
    const { prisma, service } = setup();

    await service.updateMe(dbUser, {});
    await service.updateMe({ ...dbUser, bio: 'same' }, { bio: 'same' });

    // Clerk's profile matches dbUser, so nothing needs writing at all.
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('updateMe clears the bio with null', async () => {
    const { prisma, service } = setup();

    await service.updateMe({ ...dbUser, bio: 'old' }, { bio: null });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { bio: null },
    });
  });

  describe('avatar', () => {
    const upload = (buffer: Buffer, mimetype = 'image/png') =>
      ({ buffer, size: buffer.length, mimetype }) as Express.Multer.File;
    const png = () =>
      sharp({
        create: { width: 8, height: 8, channels: 3, background: '#c00' },
      })
        .png()
        .toBuffer();

    it('uploads a real image to Clerk and saves the new URL', async () => {
      const { prisma, clerk, service } = setup();

      await service.updateAvatar(dbUser, upload(await png()));

      const [clerkId, { file }] = clerk.users.updateUserProfileImage.mock
        .calls[0] as [string, { file: Blob }];
      expect(clerkId).toBe('user_1');
      expect(file.type).toBe('image/png');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { imageUrl: 'https://img.clerk.com/avatar' },
      });
    });

    it.each([
      ['no file', undefined],
      ['a file over 1 MB', upload(Buffer.alloc(1024 * 1024 + 1))],
      ['a non-image named as PNG', upload(Buffer.from('not an image'))],
    ])('rejects %s without calling Clerk', async (_, file) => {
      const { clerk, service } = setup();

      await expect(service.updateAvatar(dbUser, file)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(clerk.users.updateUserProfileImage).not.toHaveBeenCalled();
    });

    it('removes the picture in Clerk and clears it here', async () => {
      const { prisma, clerk, service } = setup();
      const withImage = { ...dbUser, imageUrl: 'https://img.clerk.com/old' };

      await service.removeAvatar(withImage);

      expect(clerk.users.deleteUserProfileImage).toHaveBeenCalledWith('user_1');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'u1' },
        data: { imageUrl: null },
      });
    });
  });
});
