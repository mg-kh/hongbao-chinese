import {
  type ClerkClient,
  type UserJSON,
  type WebhookEvent,
} from '@clerk/backend';
import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
} from '@nestjs/common';
import { type Request } from 'express';
import { Webhook } from 'svix';
import { Public } from '../auth/auth-public.decorator';
import { AuthService } from '../auth/auth.service';

/**
 * Maps a Clerk user payload to our profile fields. `image_url` is Clerk's
 * proxied avatar: for Google/other OAuth sign-ins it is the provider's
 * profile picture. When the user has no real picture (`has_image: false`)
 * Clerk returns a generated placeholder, so we store null and let the UI
 * show its own fallback.
 */
const toProfile = (data: UserJSON) => {
  const email =
    data.email_addresses?.find((e) => e.id === data.primary_email_address_id)
      ?.email_address ?? data.email_addresses?.[0]?.email_address;
  const name =
    [data.first_name, data.last_name].filter(Boolean).join(' ').trim() ||
    data.username ||
    email?.split('@')[0] ||
    'User';
  return {
    clerkId: data.id,
    email,
    name,
    imageUrl: data.has_image ? data.image_url : null,
  };
};

@Controller('api/clerk-webhook')
export class ClerkController {
  constructor(
    private readonly authService: AuthService,
    @Inject('ClerkClient')
    private readonly clerkClient: ClerkClient,
  ) {}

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
    const { data, type } = event;
    switch (type) {
      case 'user.created': {
        const { clerkId, email, name, imageUrl } = toProfile(data);
        const user = await this.authService.validateUser({
          clerkId,
          email,
          name,
          imageUrl,
        });
        await this.clerkClient.users.updateUserMetadata(clerkId, {
          publicMetadata: {
            role: user.role,
          },
        });
        break;
      }
      case 'user.updated': {
        // Fires when the user links Google/another provider or changes
        // their picture/name in Clerk — keep our copy in sync.
        const { clerkId, name, imageUrl } = toProfile(data);
        const user = await this.authService.getUserByClerkId(clerkId);
        if (user) await this.authService.syncProfile(user, { name, imageUrl });
        break;
      }
    }

    return { success: true };
  }
}
