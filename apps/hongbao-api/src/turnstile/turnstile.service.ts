import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

const SITEVERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

interface SiteverifyResponse {
  success: boolean;
  'error-codes'?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
}

export interface TurnstileResult {
  success: boolean;
  errorCodes: string[];
}

/**
 * Server-side validation of Cloudflare Turnstile tokens.
 *
 * Env:
 * - TURNSTILE_SECRET_KEY: secret key from the Cloudflare dashboard. When it is
 *   not set, verification is skipped (local development) and a warning is
 *   logged once at startup.
 * - TURNSTILE_ALLOWED_HOSTNAMES (optional): comma-separated hostnames the
 *   token must have been issued on, e.g. "hongbao-chinese.vercel.app".
 */
@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);
  private readonly secret?: string;
  private readonly allowedHostnames: string[];

  constructor(config: ConfigService) {
    this.secret = config.get<string>('TURNSTILE_SECRET_KEY') || undefined;
    this.allowedHostnames = (
      config.get<string>('TURNSTILE_ALLOWED_HOSTNAMES') ?? ''
    )
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);

    if (!this.secret) {
      this.logger.warn(
        'TURNSTILE_SECRET_KEY is not set: Turnstile verification is disabled.',
      );
    }
  }

  get enabled(): boolean {
    return Boolean(this.secret);
  }

  async verify(
    token: string | undefined,
    options: { remoteIp?: string; action?: string } = {},
  ): Promise<TurnstileResult> {
    if (!this.secret) return { success: true, errorCodes: [] };
    if (!token)
      return { success: false, errorCodes: ['missing-input-response'] };
    // Turnstile tokens are at most 2048 characters.
    if (token.length > 2048) {
      return { success: false, errorCodes: ['invalid-input-response'] };
    }

    const body = new URLSearchParams({
      secret: this.secret,
      response: token,
      idempotency_key: randomUUID(),
    });
    if (options.remoteIp) body.append('remoteip', options.remoteIp);

    let data: SiteverifyResponse;
    try {
      const res = await fetch(SITEVERIFY_URL, {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(10_000),
      });
      data = (await res.json()) as SiteverifyResponse;
    } catch (error) {
      this.logger.error(`Turnstile siteverify request failed: ${error}`);
      return { success: false, errorCodes: ['internal-error'] };
    }

    if (!data.success) {
      return { success: false, errorCodes: data['error-codes'] ?? [] };
    }
    if (options.action && data.action !== options.action) {
      return { success: false, errorCodes: ['action-mismatch'] };
    }
    if (
      this.allowedHostnames.length > 0 &&
      (!data.hostname || !this.allowedHostnames.includes(data.hostname))
    ) {
      return { success: false, errorCodes: ['hostname-mismatch'] };
    }
    return { success: true, errorCodes: [] };
  }
}
