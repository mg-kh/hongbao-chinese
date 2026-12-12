import { verifyToken } from '@clerk/backend';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { User } from '@prisma/client';
import { getAllowedOrigins } from '../config/allowed-origins';
import { InvalidClerkUserError } from './auth.errors';
import { AuthService } from './auth.service';

type SessionClaims = Awaited<ReturnType<typeof verifyToken>> & {
  /** Custom session claim: Clerk's publicMetadata (see the report's settings). */
  metadata?: { role?: unknown };
};

interface AuthRequest extends Request {
  auth?: SessionClaims;
  user?: User;
}

/**
 * Global guard: every route needs a valid Clerk session token unless it is
 * marked @Public(). Errors:
 * - 401: no token, invalid or expired token, or the account was deleted.
 * - 403: valid token, but Clerk's data can't become a user (e.g. no email).
 * - 500: anything unexpected (database, Clerk API); AllExceptionsFilter logs
 *   and reports it. Role checks (403) happen later, in RolesGuard.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);
  private readonly authorizedParties: string[];

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private reflector: Reflector,
  ) {
    this.authorizedParties = getAllowedOrigins(
      this.configService.get<string>('ALLOWED_ORIGINS'),
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();
    const claims = await this.verify(this.readBearerToken(req));
    const user = await this.findOrCreateUser(claims.sub);

    if (user.deletedAt) {
      throw new UnauthorizedException('Account deleted');
    }

    // Only when the session token has the `metadata` claim at all: without
    // it (claim not set up in Clerk) we can't tell what Clerk has.
    if (claims.metadata) {
      this.authService.repairRoleDrift(user, claims.metadata.role);
    }

    req.auth = claims;
    req.user = user;
    return true;
  }

  private readBearerToken(req: AuthRequest): string {
    const header = (req.headers as unknown as Record<string, unknown>)[
      'authorization'
    ];
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid token');
    }
    const token = header.slice('Bearer '.length).trim();
    if (!token) throw new UnauthorizedException('Missing or invalid token');
    return token;
  }

  private async verify(token: string): Promise<SessionClaims> {
    let claims: SessionClaims;
    try {
      claims = await verifyToken(token, {
        secretKey: this.configService.get<string>('CLERK_SECRET_KEY')!,
        authorizedParties: this.authorizedParties,
      });
    } catch (error) {
      // Expired tokens are routine; log the reason at debug level only.
      this.logger.debug(`Rejected token: ${(error as Error).message}`);
      throw new UnauthorizedException('Invalid token');
    }
    if (!claims.sub) throw new UnauthorizedException('Invalid token payload');
    return claims;
  }

  /**
   * Our user for this Clerk id. If there's none, the user.created webhook
   * failed, is late, or hasn't arrived yet: create the user from Clerk now
   * so the account works without the webhook.
   */
  private async findOrCreateUser(clerkId: string): Promise<User> {
    const existing = await this.authService.getUserByClerkId(clerkId);
    if (existing) return existing;

    try {
      return await this.authService.provisionFromClerk(clerkId);
    } catch (error) {
      if (error instanceof InvalidClerkUserError) {
        this.logger.warn(error.message);
        throw new ForbiddenException(
          'Your account is missing required details (a verified email address).',
        );
      }
      this.logger.error(
        { err: error as Error },
        `Could not create missing user ${clerkId}`,
      );
      throw error;
    }
  }
}
