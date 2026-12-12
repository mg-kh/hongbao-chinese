import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { AuthService } from './auth.service';

/** AuthGuard puts our database user (not the Clerk user) on the request. */
export interface AuthRequest extends Request {
  user: User;
}

@ApiBearerAuth('access-token')
@Controller('')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  getMe(@Req() req: AuthRequest) {
    return req.user;
  }

  /**
   * Called by the web app's "finishing setup" page when a signed-in user's
   * session has no role yet. AuthGuard has already created the user if they
   * were missing; this makes sure Clerk has their role, so the next session
   * token carries it. Returns the role.
   */
  @Post('me/sync')
  @HttpCode(HttpStatus.OK)
  async syncMe(@Req() req: AuthRequest) {
    await this.authService.syncRoleToClerk(req.user);
    return { role: req.user.role };
  }
}
