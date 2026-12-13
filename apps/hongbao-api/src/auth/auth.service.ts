import { type ClerkClient } from '@clerk/backend';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Prisma, Role, User } from '@prisma/client';
import { AVATAR_MIME_TYPES, MAX_AVATAR_BYTES } from '@repo/shared';
import sharp from 'sharp';
import { PrismaService } from '../prisma/prisma.service';
import { InvalidClerkUserError } from './auth.errors';
import { type ClerkProfile, profileFromClerkUser } from './clerk-profile';
import { UpdateMeDto } from './dto/update-me.dto';
import { ValidateUserDto, ValidateUserSchema } from './dto/validate-user.dto';

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === 'P2002';

/**
 * The avatar's real type from its bytes, or null when it isn't an image we
 * accept (or isn't an image at all).
 */
const detectImageType = async (
  buffer: Buffer,
): Promise<(typeof AVATAR_MIME_TYPES)[number] | null> => {
  try {
    const { format } = await sharp(buffer).metadata();
    const mime = `image/${format}`;
    return (AVATAR_MIME_TYPES as readonly string[]).includes(mime)
      ? (mime as (typeof AVATAR_MIME_TYPES)[number])
      : null;
  } catch {
    return null;
  }
};

/** How often AuthGuard may repair one user's role in Clerk. */
const ROLE_REPAIR_INTERVAL_MS = 60_000;

type ProfileUpdate = {
  name?: string;
  imageUrl?: string | null;
  email?: string;
  emailVerified?: boolean;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  /**
   * Provisioning in flight per clerkId. A new user's first page load fires
   * several API calls at once; they share one Clerk lookup and one insert
   * instead of racing each other.
   */
  private readonly provisioning = new Map<string, Promise<User>>();

  /** clerkId → last time AuthGuard repaired that user's role in Clerk. */
  private readonly lastRoleRepair = new Map<string, number>();

  constructor(
    private readonly prisma: PrismaService,
    @Inject('ClerkClient')
    private readonly clerkClient: ClerkClient,
  ) {}

  async getUserByClerkId(clerkId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { clerkId },
    });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Finds our user for a Clerk user, or creates one. A user is matched by
   * clerkId first, then by email (see `linkByEmail`).
   */
  async validateUser(params: ValidateUserDto): Promise<User> {
    const { clerkId, email, name, imageUrl } = params;

    const byClerkId = await this.getUserByClerkId(clerkId);
    if (byClerkId) return this.syncProfile(byClerkId, params);

    const byEmail = await this.getUserByEmail(email);
    if (byEmail) return this.linkByEmail(byEmail, params);

    try {
      return await this.prisma.user.create({
        data: {
          clerkId,
          email,
          name,
          imageUrl,
          role: Role.STUDENT,
        },
      });
    } catch (error) {
      // The webhook and the first API call (AuthGuard) can both create the
      // same user at once: whoever loses the race reads the winner's row.
      if (!isUniqueViolation(error)) throw error;
      const created = await this.getUserByClerkId(clerkId);
      if (created) return created;
      const sameEmail = await this.getUserByEmail(email);
      if (sameEmail) return this.linkByEmail(sameEmail, params);
      throw error;
    }
  }

  /**
   * An existing account has this email but a different clerkId: the person
   * deleted their Clerk account and signed up again, or we moved to another
   * Clerk instance. Point the account at the new clerkId so it keeps its
   * purchases and enrollments (same row, same id), and undo a soft delete.
   *
   * Only when Clerk has verified the email: otherwise anyone could sign up
   * with someone else's address and take over their account.
   */
  private async linkByEmail(
    user: User,
    params: ValidateUserDto,
  ): Promise<User> {
    if (!params.emailVerified) {
      throw new InvalidClerkUserError(
        params.clerkId,
        `its email matches existing user ${user.id} but isn't verified`,
      );
    }
    this.logger.warn(
      `Linking user ${user.id} to Clerk user ${params.clerkId} (was ${user.clerkId}) by verified email`,
    );
    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        clerkId: params.clerkId,
        name: params.name,
        imageUrl: params.imageUrl,
        deletedAt: null,
      },
    });
  }

  /**
   * Creates (or links) our user from a Clerk profile and makes sure Clerk's
   * publicMetadata.role matches our role, which the web app reads from the
   * session. `clerkRole` is the role Clerk has now, to skip a needless write.
   *
   * Throws InvalidClerkUserError when Clerk's data can't be saved (no email,
   * unverified email of another account): retrying won't help.
   *
   * `failOnRoleSync: false` logs a failed role copy instead of throwing: the
   * API reads the role from our database, so a request can still go on.
   */
  async ensureUser(
    profile: ClerkProfile,
    clerkRole: unknown,
    { failOnRoleSync = true }: { failOnRoleSync?: boolean } = {},
  ): Promise<User> {
    const parsed = ValidateUserSchema.safeParse(profile);
    if (!parsed.success) {
      const fields = parsed.error.issues.map((i) => i.path.join('.'));
      throw new InvalidClerkUserError(
        profile.clerkId,
        `missing or invalid ${fields.join(', ')}`,
      );
    }
    const user = await this.validateUser(parsed.data);
    if (clerkRole === user.role) return user;

    try {
      await this.pushRoleToClerk(user);
    } catch (error) {
      if (failOnRoleSync) throw error;
      this.logger.warn(
        { err: error as Error },
        `Could not copy role to Clerk for ${user.clerkId}`,
      );
    }
    return user;
  }

  /**
   * Fallback for a signed-in Clerk user missing from our database, e.g. the
   * user.created webhook failed, is late, or never arrived. Called by
   * AuthGuard so the account works without the webhook.
   */
  provisionFromClerk(clerkId: string): Promise<User> {
    const inFlight = this.provisioning.get(clerkId);
    if (inFlight) return inFlight;

    const job = (async () => {
      const clerkUser = await this.clerkClient.users.getUser(clerkId);
      const user = await this.ensureUser(
        profileFromClerkUser(clerkUser),
        clerkUser.publicMetadata?.role,
        { failOnRoleSync: false },
      );
      this.logger.log(`Provisioned user ${clerkId} without the webhook`);
      return user;
    })().finally(() => this.provisioning.delete(clerkId));

    this.provisioning.set(clerkId, job);
    return job;
  }

  /**
   * Makes Clerk's publicMetadata.role match our database role. Used by the
   * web app's "finishing setup" page when the session has no role yet.
   */
  async syncRoleToClerk(user: User): Promise<void> {
    const clerkUser = await this.clerkClient.users.getUser(user.clerkId);
    if (clerkUser.publicMetadata?.role !== user.role) {
      await this.pushRoleToClerk(user);
    }
  }

  /** Writes our database role to Clerk's publicMetadata.role. */
  async pushRoleToClerk(user: User): Promise<void> {
    await this.clerkClient.users.updateUserMetadata(user.clerkId, {
      publicMetadata: { role: user.role },
    });
  }

  /**
   * Our database is the source of truth for roles. When a session token
   * carries a different role (an admin changed it but the copy to Clerk
   * failed, or someone edited it in the Clerk dashboard), copy ours over
   * Clerk's. Runs in the background, at most once a minute per user, and
   * never throws. `tokenRole` undefined means the token has no role claim.
   */
  repairRoleDrift(user: User, tokenRole: unknown): void {
    if (tokenRole === user.role) return;
    const now = Date.now();
    const last = this.lastRoleRepair.get(user.clerkId) ?? 0;
    if (now - last < ROLE_REPAIR_INTERVAL_MS) return;
    this.lastRoleRepair.set(user.clerkId, now);

    this.syncRoleToClerk(user).catch((error: unknown) =>
      this.logger.warn(
        { err: error as Error },
        `Could not repair role in Clerk for ${user.clerkId}`,
      ),
    );
  }

  /**
   * `PATCH me`. The web app has just changed the name / avatar in Clerk, and
   * the user.updated webhook may not have arrived yet: copy them from Clerk
   * now so the profile shows the change straight away. Then save the bio,
   * when one was sent (null clears it).
   */
  async updateMe(user: User, dto: UpdateMeDto): Promise<User> {
    const clerkUser = await this.clerkClient.users.getUser(user.clerkId);
    const synced = await this.syncProfile(
      user,
      profileFromClerkUser(clerkUser),
    );
    if (dto.bio === undefined || dto.bio === synced.bio) return synced;
    return this.prisma.user.update({
      where: { id: user.id },
      data: { bio: dto.bio },
    });
  }

  /**
   * `POST me/avatar`: sets the user's profile picture in Clerk (where it
   * lives) and copies the new URL to our row. Multer already caps the upload
   * at MAX_AVATAR_BYTES; the size is checked again here, and the content
   * must really be one of AVATAR_MIME_TYPES (the declared type alone can lie).
   */
  async updateAvatar(
    user: User,
    file: Express.Multer.File | undefined,
  ): Promise<User> {
    if (!file) throw new BadRequestException('avatar is required');
    if (file.size > MAX_AVATAR_BYTES) {
      throw new BadRequestException('avatar must be 1 MB or smaller');
    }
    const mimeType = await detectImageType(file.buffer);
    if (!mimeType) {
      throw new BadRequestException('avatar must be a JPEG, PNG, WebP or GIF');
    }
    const clerkUser = await this.clerkClient.users.updateUserProfileImage(
      user.clerkId,
      { file: new Blob([new Uint8Array(file.buffer)], { type: mimeType }) },
    );
    return this.syncProfile(user, profileFromClerkUser(clerkUser));
  }

  /** `DELETE me/avatar`: removes the profile picture in Clerk and here. */
  async removeAvatar(user: User): Promise<User> {
    const clerkUser = await this.clerkClient.users.deleteUserProfileImage(
      user.clerkId,
    );
    return this.syncProfile(user, profileFromClerkUser(clerkUser));
  }

  /**
   * user.deleted webhook: soft-delete the user. Purchases, enrollments and
   * other history stay; push tokens are removed so the device stops getting
   * this user's notifications. Returns false if no active user had this id.
   */
  async deactivateUser(clerkId: string): Promise<boolean> {
    const user = await this.getUserByClerkId(clerkId);
    if (!user || user.deletedAt) return false;
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { deletedAt: new Date() },
      }),
      this.prisma.fcmToken.deleteMany({ where: { userId: user.id } }),
    ]);
    this.logger.log(`Soft-deleted user ${user.id} (Clerk user ${clerkId})`);
    return true;
  }

  /**
   * Keeps the stored name / avatar / email in step with Clerk (e.g. the
   * Google or other OAuth profile picture). Only writes when something
   * changed. A new email is saved only when Clerk has verified it and no
   * other account uses it.
   */
  async syncProfile(user: User, profile: ProfileUpdate): Promise<User> {
    const data: Prisma.UserUpdateInput = {};
    if (profile.name && profile.name !== user.name) data.name = profile.name;
    if (profile.imageUrl !== undefined && profile.imageUrl !== user.imageUrl) {
      data.imageUrl = profile.imageUrl;
    }
    if (profile.email && profile.email !== user.email) {
      if (profile.emailVerified) {
        data.email = profile.email;
      } else {
        this.logger.warn(
          `Not saving unverified email change for user ${user.id}`,
        );
      }
    }
    if (Object.keys(data).length === 0) return user;

    try {
      return await this.prisma.user.update({ where: { id: user.id }, data });
    } catch (error) {
      if (!data.email || !isUniqueViolation(error)) throw error;
      // Another account already has this email: keep ours, save the rest.
      this.logger.warn(
        `Email change for user ${user.id} skipped: another account uses it`,
      );
      delete data.email;
      if (Object.keys(data).length === 0) return user;
      return this.prisma.user.update({ where: { id: user.id }, data });
    }
  }
}
