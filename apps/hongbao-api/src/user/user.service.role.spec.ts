import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma, Role, type User } from '@prisma/client';
import { type AuthService } from '../auth/auth.service';
import { type PrismaService } from '../prisma/prisma.service';
import { UserService } from './user.service';

const admin = { id: 'admin-1', role: Role.ADMIN } as User;
const student = {
  id: 'u1',
  clerkId: 'user_1',
  role: Role.STUDENT,
} as User;

const setup = () => {
  const prisma = {
    user: {
      update: jest
        .fn()
        .mockImplementation(({ data }: { data: Partial<User> }) =>
          Promise.resolve({ ...student, ...data }),
        ),
    },
  };
  const authService = { pushRoleToClerk: jest.fn().mockResolvedValue({}) };
  const service = new UserService(
    prisma as unknown as PrismaService,
    authService as unknown as AuthService,
  );
  return { prisma, authService, service };
};

describe('UserService.updateRole (M1)', () => {
  it('saves the role in the database first, then copies it to Clerk', async () => {
    const { prisma, authService, service } = setup();

    const res = await service.updateRole(admin, 'u1', { role: Role.TEACHER });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { role: Role.TEACHER },
    });
    expect(authService.pushRoleToClerk).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'u1', role: Role.TEACHER }),
    );
    expect(res.data).toEqual({
      id: 'u1',
      role: Role.TEACHER,
      clerkSynced: true,
    });
  });

  it('keeps the database change when the copy to Clerk fails', async () => {
    const { authService, service } = setup();
    authService.pushRoleToClerk.mockRejectedValue(new Error('clerk down'));

    const res = await service.updateRole(admin, 'u1', { role: Role.TEACHER });

    expect(res.data).toEqual({
      id: 'u1',
      role: Role.TEACHER,
      clerkSynced: false,
    });
  });

  it("refuses to change the admin's own role", async () => {
    const { prisma, service } = setup();

    await expect(
      service.updateRole(admin, 'admin-1', { role: Role.STUDENT }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('answers 404 for an unknown user', async () => {
    const { prisma, authService, service } = setup();
    prisma.user.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('missing', {
        code: 'P2025',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.updateRole(admin, 'nope', { role: Role.TEACHER }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(authService.pushRoleToClerk).not.toHaveBeenCalled();
  });
});
