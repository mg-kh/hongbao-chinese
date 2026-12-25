import { BadRequestException } from '@nestjs/common';
import { type Request } from 'express';
import { Webhook } from 'svix';
import { InvalidClerkUserError } from '../auth/auth.errors';
import { type AuthService } from '../auth/auth.service';
import { ClerkController } from './clerk.controller';

const SECRET = `whsec_${Buffer.from('test-webhook-secret').toString('base64')}`;

const userJSON = (over: Record<string, unknown> = {}) => ({
  id: 'user_1',
  email_addresses: [
    {
      id: 'e1',
      email_address: 'new@example.com',
      verification: { status: 'verified' },
    },
  ],
  primary_email_address_id: 'e1',
  first_name: 'Mya',
  last_name: null,
  username: null,
  has_image: false,
  image_url: 'https://img.clerk.com/placeholder',
  public_metadata: {},
  ...over,
});

/** Sends an event signed like Clerk (svix) does. */
const send = (
  controller: ClerkController,
  event: unknown,
  signature?: string,
) => {
  const body = JSON.stringify(event);
  const id = 'msg_1';
  const timestamp = new Date();
  const signed = new Webhook(SECRET).sign(id, timestamp, body);
  return controller.handleWebhook(
    { body: Buffer.from(body) } as unknown as Request,
    id,
    String(Math.floor(timestamp.getTime() / 1000)),
    signature ?? signed,
  );
};

describe('ClerkController (webhook)', () => {
  const authService = {
    ensureUser: jest.fn(),
    getUserByClerkId: jest.fn(),
    syncProfile: jest.fn(),
    deactivateUser: jest.fn(),
  };
  const controller = new ClerkController(authService as unknown as AuthService);

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.CLERK_WEBHOOK_SECRET = SECRET;
  });

  it('rejects a bad signature', async () => {
    await expect(
      send(controller, { type: 'user.created', data: userJSON() }, 'v1,bad'),
    ).rejects.toThrow(BadRequestException);
    expect(authService.ensureUser).not.toHaveBeenCalled();
  });

  it('user.created creates the user', async () => {
    await expect(
      send(controller, { type: 'user.created', data: userJSON() }),
    ).resolves.toEqual({ success: true });
    expect(authService.ensureUser).toHaveBeenCalledWith(
      expect.objectContaining({ clerkId: 'user_1', emailVerified: true }),
      undefined,
    );
  });

  it('answers 200 for a user that cannot be saved, so Clerk stops retrying (H4)', async () => {
    authService.ensureUser.mockRejectedValue(
      new InvalidClerkUserError('user_1', 'missing or invalid email'),
    );

    await expect(
      send(controller, {
        type: 'user.created',
        data: userJSON({ email_addresses: [] }),
      }),
    ).resolves.toEqual({ success: true, skipped: true });
  });

  it('still fails on unexpected errors, so Clerk retries', async () => {
    authService.ensureUser.mockRejectedValue(new Error('database down'));

    await expect(
      send(controller, { type: 'user.created', data: userJSON() }),
    ).rejects.toThrow('database down');
  });

  it('user.updated passes the verified primary email to syncProfile (M3)', async () => {
    const user = { id: 'u1' };
    authService.getUserByClerkId.mockResolvedValue(user);

    await send(controller, { type: 'user.updated', data: userJSON() });

    expect(authService.syncProfile).toHaveBeenCalledWith(
      user,
      expect.objectContaining({
        email: 'new@example.com',
        emailVerified: true,
        name: 'Mya',
      }),
    );
  });

  it('user.updated ignores users we do not have', async () => {
    authService.getUserByClerkId.mockResolvedValue(null);

    await send(controller, { type: 'user.updated', data: userJSON() });

    expect(authService.syncProfile).not.toHaveBeenCalled();
  });

  it('user.deleted soft-deletes the user (M2)', async () => {
    await send(controller, {
      type: 'user.deleted',
      data: { id: 'user_1', deleted: true, object: 'user' },
    });

    expect(authService.deactivateUser).toHaveBeenCalledWith('user_1');
  });
});
