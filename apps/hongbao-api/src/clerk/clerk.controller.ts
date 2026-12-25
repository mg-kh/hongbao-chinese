import { type WebhookEvent } from '@clerk/backend';
import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
} from '@nestjs/common';
import { type Request } from 'express';
import { Webhook } from 'svix';
import { Public } from '../auth/auth-public.decorator';
import { InvalidClerkUserError } from '../auth/auth.errors';
import { AuthService } from '../auth/auth.service';
import { profileFromUserJSON } from '../auth/clerk-profile';

@Controller('api/clerk-webhook')
export class ClerkController {
  private readonly logger = new Logger(ClerkController.name);

  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: Request,
    @Headers('svix-id') svixId: string,
    @Headers('svix-timestamp') svixTimestamp: string,
    @Headers('svix-signature') svixSignature: string,
  ) {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
      throw new Error('Missing CLERK_WEBHOOK_SECRET');
    }

    if (!svixId || !svixTimestamp || !svixSignature) {
      throw new BadRequestException('Missing svix headers');
    }

    const payload = req.body as Buffer;
    const body = payload.toString();

    const wh = new Webhook(WEBHOOK_SECRET);

    let event: WebhookEvent;

    try {
      event = wh.verify(body, {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      }) as WebhookEvent;
    } catch (e) {
      throw new BadRequestException(e);
    }
    return this.handleEvent(event);
  }

  private async handleEvent(event: WebhookEvent) {
    try {
      switch (event.type) {
        case 'user.created': {
          // AuthGuard also creates the user on their first API call if this
          // webhook is late or fails; ensureUser is safe to run twice.
          await this.authService.ensureUser(
            profileFromUserJSON(event.data),
            event.data.public_metadata?.role,
          );
          break;
        }
        case 'user.updated': {
          // Fires when the user links Google/another provider or changes
          // their picture, name or primary email in Clerk: keep our copy in
          // sync (a new email only once Clerk has verified it).
          const profile = profileFromUserJSON(event.data);
          const user = await this.authService.getUserByClerkId(profile.clerkId);
          if (user) await this.authService.syncProfile(user, profile);
          break;
        }
        case 'user.deleted': {
          // Soft delete: purchases and enrollments are kept.
          if (event.data.id) {
            await this.authService.deactivateUser(event.data.id);
          }
          break;
        }
      }
    } catch (error) {
      // Clerk's data can't become a user (e.g. no email). Retrying won't
      // help, so answer 200 to stop Clerk retrying, and log why.
      if (!(error instanceof InvalidClerkUserError)) throw error;
      this.logger.warn(`Skipped ${event.type}: ${error.message}`);
      return { success: true, skipped: true };
    }

    return { success: true };
  }
}
