import { verifyToken } from '@clerk/backend';
import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { type ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Role, type User } from '@prisma/client';
import { InvalidClerkUserError } from './auth.errors';
import { AuthGuard } from './auth.guard';
import { type AuthService } from './auth.service';

jest.mock('@clerk/backend', () => ({ verifyToken: jest.fn() }));

const dbUser = {
  id: 'u1',
  clerkId: 'user_1',
  role: Role.STUDENT,
  deletedAt: null,
} as User;

// A plain function and class with no @Public() metadata.
const handler = () => undefined;
class TestController {}

const contextFor = (req: Record<string, unknown>) =>
  ({
    getHandler: () => handler,
    getClass: () => TestController,
    switchToHttp: () => ({ getRequest: () => req }),
  }) as unknown as ExecutionContext;

describe('AuthGuard', () => {
  const authService = {
    getUserByClerkId: jest.fn(),
    provisionFromClerk: jest.fn(),
    repairRoleDrift: jest.fn(),
  };
  const env: Record<string, string> = {
    CLERK_SECRET_KEY: 'sk_test',
    ALLOWED_ORIGINS: 'https://app.example.com, http://localhost:3000/',
  };
  const config = {
    get: (key: string) => env[key],
  } as unknown as ConfigService;
  const guard = new AuthGuard(
    authService as unknown as AuthService,
    config,
    new Reflector(),
  );
  const request = (...args: [authorization?: unknown]) => ({
    headers: { authorization: args.length ? args[0] : 'Bearer tok' },
  });
  const run = (req: Record<string, unknown> = request()) =>
    guard.canActivate(contextFor(req));

  beforeEach(() => {
    jest.resetAllMocks();
    (verifyToken as jest.Mock).mockResolvedValue({
      sub: 'user_1',
      metadata: { role: Role.STUDENT },
    });
  });

  describe('authentication failures → 401 (M4)', () => {
    it.each([undefined, 'Basic abc', 'Bearer ', ['Bearer tok']])(
      'rejects authorization header %p',
      async (header) => {
        await expect(run(request(header))).rejects.toThrow(
          UnauthorizedException,
        );
        expect(verifyToken).not.toHaveBeenCalled();
      },
    );

    it('rejects an invalid or expired token without looking up the user', async () => {
      (verifyToken as jest.Mock).mockRejectedValue(new Error('expired'));

      await expect(run()).rejects.toThrow(UnauthorizedException);
      expect(authService.getUserByClerkId).not.toHaveBeenCalled();
    });

    it('rejects a token without a subject', async () => {
      (verifyToken as jest.Mock).mockResolvedValue({});

      await expect(run()).rejects.toThrow(UnauthorizedException);
    });

    it('rejects a soft-deleted user (M2)', async () => {
      authService.getUserByClerkId.mockResolvedValue({
        ...dbUser,
        deletedAt: new Date(),
      });

      await expect(run()).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('server errors → 500, not 401 (M4)', () => {
    it('lets a database error through for AllExceptionsFilter', async () => {
      const dbDown = new Error('connection refused');
      authService.getUserByClerkId.mockRejectedValue(dbDown);

      await expect(run()).rejects.toBe(dbDown);
    });

    it('lets a Clerk API error during provisioning through', async () => {
      const clerkDown = new Error('clerk down');
      authService.getUserByClerkId.mockResolvedValue(null);
      authService.provisionFromClerk.mockRejectedValue(clerkDown);

      await expect(run()).rejects.toBe(clerkDown);
    });
  });

  it('answers 403 when Clerk data cannot become a user (H4)', async () => {
    authService.getUserByClerkId.mockResolvedValue(null);
    authService.provisionFromClerk.mockRejectedValue(
      new InvalidClerkUserError('user_1', 'missing or invalid email'),
    );

    await expect(run()).rejects.toThrow(ForbiddenException);
  });

  it('uses the existing user without calling Clerk', async () => {
    authService.getUserByClerkId.mockResolvedValue(dbUser);
    const req = request();

    await expect(run(req)).resolves.toBe(true);
    expect(req).toMatchObject({ user: dbUser });
    expect(authService.provisionFromClerk).not.toHaveBeenCalled();
  });

  it('creates a missing user from Clerk (H1)', async () => {
    authService.getUserByClerkId.mockResolvedValue(null);
    authService.provisionFromClerk.mockResolvedValue(dbUser);
    const req = request();

    await expect(run(req)).resolves.toBe(true);
    expect(authService.provisionFromClerk).toHaveBeenCalledWith('user_1');
    expect(req).toMatchObject({ user: dbUser });
  });

  it('only accepts tokens issued to our own web app (L1)', async () => {
    authService.getUserByClerkId.mockResolvedValue(dbUser);

    await run();

    expect(verifyToken).toHaveBeenCalledWith('tok', {
      secretKey: 'sk_test',
      authorizedParties: ['https://app.example.com', 'http://localhost:3000'],
    });
  });

  it('passes the token role to role drift repair (M1)', async () => {
    authService.getUserByClerkId.mockResolvedValue(dbUser);
    (verifyToken as jest.Mock).mockResolvedValue({
      sub: 'user_1',
      metadata: { role: Role.ADMIN },
    });

    await run();

    expect(authService.repairRoleDrift).toHaveBeenCalledWith(
      dbUser,
      Role.ADMIN,
    );
  });

  it('skips role drift repair when the token has no metadata claim', async () => {
    authService.getUserByClerkId.mockResolvedValue(dbUser);
    (verifyToken as jest.Mock).mockResolvedValue({ sub: 'user_1' });

    await run();

    expect(authService.repairRoleDrift).not.toHaveBeenCalled();
  });
});
