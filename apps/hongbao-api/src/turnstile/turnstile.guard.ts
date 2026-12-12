import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { TURNSTILE_ACTION_KEY, TURNSTILE_HEADER } from './turnstile.constants';
import { TurnstileService } from './turnstile.service';

@Injectable()
export class TurnstileGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly turnstile: TurnstileService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.turnstile.enabled) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const action =
      this.reflector.get<string | null>(
        TURNSTILE_ACTION_KEY,
        context.getHandler(),
      ) ?? undefined;
    const header = req.headers[TURNSTILE_HEADER];
    const token = Array.isArray(header) ? header[0] : header;

    // Only forward the visitor IP when Cloudflare supplied it; req.ip may be
    // a reverse proxy's address, which would weaken Turnstile's checks.
    const cfIp = req.headers['cf-connecting-ip'];
    const result = await this.turnstile.verify(token, {
      remoteIp: typeof cfIp === 'string' ? cfIp : undefined,
      action,
    });
    if (!result.success) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Human verification failed. Please try again.',
        code: 'TURNSTILE_FAILED',
        details: result.errorCodes,
      });
    }
    return true;
  }
}
