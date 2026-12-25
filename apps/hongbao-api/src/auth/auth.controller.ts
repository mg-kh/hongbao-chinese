import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { MAX_AVATAR_BYTES } from '@repo/shared';
import { AuthService } from './auth.service';
import { UpdateMeDto } from './dto/update-me.dto';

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

  /** The signed-in user edits their own profile (see UpdateMeSchema). */
  @Patch('me')
  updateMe(@Req() req: AuthRequest, @Body() dto: UpdateMeDto) {
    return this.authService.updateMe(req.user, dto);
  }

  /**
   * multipart/form-data with one `avatar` image (JPEG, PNG, WebP or GIF),
   * at most 1 MB: larger uploads are cut off by multer with 413.
   */
  @Post('me/avatar')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['avatar'],
      properties: { avatar: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('avatar', {
      limits: { fileSize: MAX_AVATAR_BYTES, files: 1 },
    }),
  )
  updateAvatar(
    @Req() req: AuthRequest,
    @UploadedFile() avatar: Express.Multer.File | undefined,
  ) {
    return this.authService.updateAvatar(req.user, avatar);
  }

  @Delete('me/avatar')
  removeAvatar(@Req() req: AuthRequest) {
    return this.authService.removeAvatar(req.user);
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
