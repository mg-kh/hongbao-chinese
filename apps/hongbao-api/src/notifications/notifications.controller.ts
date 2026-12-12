import { CurrentUser } from '@/decorators/current-user.decorator';
import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role, type User } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { RemoveNotificationTokenDto } from './dto/remove-notification-token.dto';
import { SaveNotificationTokenDto } from './dto/save-notification-token.dto';
import { SendNotificationDto } from './dto/send-notification.dto';
import { NotificationsService } from './notifications.service';

@ApiTags('Dashboard - Notifications')
@ApiBearerAuth('access-token')
@Controller('dashboard/notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send-to-user')
  @Roles(Role.ADMIN)
  sendToUser(@CurrentUser() user: User, @Body() data: SendNotificationDto) {
    return this.notificationsService.sendToUser(data, user?.id);
  }

  @Post('save-noti-token')
  saveNotiToken(
    @CurrentUser() user: User,
    @Body() data: SaveNotificationTokenDto,
  ) {
    return this.notificationsService.saveNotiToken(data, user?.id);
  }

  /** Called on sign-out so a shared device stops getting this user's pushes. */
  @Post('remove-noti-token')
  @HttpCode(HttpStatus.OK)
  removeNotiToken(
    @CurrentUser() user: User,
    @Body() data: RemoveNotificationTokenDto,
  ) {
    return this.notificationsService.removeNotiToken(data, user.id);
  }
}
