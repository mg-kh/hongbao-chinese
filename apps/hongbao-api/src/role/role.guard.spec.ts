import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './role.guard';

const contextFor = (user?: { role: Role }) =>
  ({
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);
  const requireRoles = (roles: Role[] | undefined) =>
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(roles);

  afterEach(() => jest.restoreAllMocks());

  it('allows routes without @Roles', () => {
    requireRoles(undefined);
    expect(guard.canActivate(contextFor())).toBe(true);
  });

  it('allows a user with a required role', () => {
    requireRoles([Role.ADMIN, Role.TEACHER]);
    expect(guard.canActivate(contextFor({ role: Role.TEACHER }))).toBe(true);
  });

  it('forbids a user without a required role', () => {
    requireRoles([Role.ADMIN]);
    expect(() => guard.canActivate(contextFor({ role: Role.STUDENT }))).toThrow(
      ForbiddenException,
    );
  });

  it('forbids when no user is attached', () => {
    requireRoles([Role.ADMIN]);
    expect(() => guard.canActivate(contextFor())).toThrow(ForbiddenException);
  });
});
