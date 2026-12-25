import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@/decorators/current-user.decorator';
import { Role, type User } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { AssignUserPromoCodesDto } from './dto/assign-user-promo-codes.dto';
import { FilterSubscriptionDto } from './dto/filter-subscription.dto';
import { FilterUserDto } from './dto/filter-user.dto';
import { GrantSubscriptionDto } from './dto/grant-subscription.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UserService } from './user.service';

@ApiTags('Dashboard - User')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll(@Query() query: FilterUserDto) {
    return this.userService.findAll(query);
  }

  // Keep above `:id` so "subscriptions" isn't read as a user id.
  @Get('subscriptions')
  findSubscriptions(@Query() query: FilterSubscriptionDto) {
    return this.userService.findSubscriptions(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id/role')
  updateRole(
    @CurrentUser() actor: User,
    @Param('id') id: string,
    @Body() data: UpdateUserRoleDto,
  ) {
    return this.userService.updateRole(actor, id, data);
  }

  @Post(':id/promo-codes')
  assignPromoCodes(
    @Param('id') id: string,
    @Body() data: AssignUserPromoCodesDto,
  ) {
    return this.userService.assignPromoCodes(id, data);
  }

  @Delete(':id/promo-codes/:promoCodeId')
  removePromoCode(
    @Param('id') id: string,
    @Param('promoCodeId') promoCodeId: string,
  ) {
    return this.userService.removePromoCode(id, promoCodeId);
  }

  @Post(':id/subscription')
  grantSubscription(
    @Param('id') id: string,
    @Body() data: GrantSubscriptionDto,
  ) {
    return this.userService.grantSubscription(id, data);
  }

  @Delete(':id/subscription')
  revokeSubscription(@Param('id') id: string) {
    return this.userService.revokeSubscription(id);
  }
}
