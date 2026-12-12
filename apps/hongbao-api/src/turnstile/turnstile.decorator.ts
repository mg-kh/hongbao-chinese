import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiHeader } from '@nestjs/swagger';
import { TURNSTILE_ACTION_KEY, TURNSTILE_HEADER } from './turnstile.constants';
import { TurnstileGuard } from './turnstile.guard';

/**
 * Requires a valid Cloudflare Turnstile token in the `cf-turnstile-response`
 * header. Pass `action` to also require that the widget was rendered with the
 * same `action` (must match the web client's TurnstileWidget `action` prop).
 */
export const RequireTurnstile = (action?: string) =>
  applyDecorators(
    SetMetadata(TURNSTILE_ACTION_KEY, action ?? null),
    UseGuards(TurnstileGuard),
    ApiHeader({
      name: TURNSTILE_HEADER,
      description: 'Cloudflare Turnstile token',
      required: false,
    }),
  );
