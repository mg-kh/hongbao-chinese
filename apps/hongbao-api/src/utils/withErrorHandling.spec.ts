import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { toHttpException, withErrorHandling } from './withErrorHandling';

const prismaError = (code: string, meta?: Record<string, unknown>) =>
  new Prisma.PrismaClientKnownRequestError('internal prisma details', {
    code,
    clientVersion: 'test',
    meta,
  });

describe('toHttpException', () => {
  it('passes HttpExceptions through unchanged', () => {
    const error = new ForbiddenException('nope');
    expect(toHttpException(error)).toBe(error);
  });

  it('maps known Prisma errors to 4xx responses', () => {
    expect(toHttpException(prismaError('P2025'))).toBeInstanceOf(
      NotFoundException,
    );
    const conflict = toHttpException(
      prismaError('P2002', { target: ['email'] }),
    );
    expect(conflict).toBeInstanceOf(ConflictException);
    expect(conflict.message).toBe('A record with this email already exists');
    expect(toHttpException(prismaError('P2003'))).toBeInstanceOf(
      BadRequestException,
    );
  });

  it('does not leak raw Prisma messages for unmapped codes', () => {
    const result = toHttpException(prismaError('P2000'));
    expect(result).toBeInstanceOf(BadRequestException);
    expect(result.message).not.toContain('internal prisma details');
  });

  it('keeps client http-error statuses from body-parser', () => {
    const error = Object.assign(new Error('request entity too large'), {
      status: 413,
      expose: true,
    });
    expect(toHttpException(error).getStatus()).toBe(413);
  });

  it('turns unknown errors into a 500 that keeps the cause', () => {
    const original = new Error('boom');
    const result = toHttpException(original);
    expect(result).toBeInstanceOf(InternalServerErrorException);
    expect(result.cause).toBe(original);
  });
});

describe('withErrorHandling', () => {
  it('returns the action result', async () => {
    await expect(withErrorHandling(() => Promise.resolve(42))).resolves.toBe(
      42,
    );
  });

  it('rethrows mapped exceptions', async () => {
    await expect(
      withErrorHandling(() => Promise.reject(prismaError('P2025'))),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
