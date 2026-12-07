import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { AssignUserCouponsDto } from './dto/assign-user-coupons.dto';
import { FilterEnrollmentDto } from './dto/filter-enrollment.dto';
import { FilterUserDto } from './dto/filter-user.dto';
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

  // Keep above `:id` so "enrollments" isn't read as a user id.
  @Get('enrollments')
  findEnrollments(@Query() query: FilterEnrollmentDto) {
    return this.userService.findEnrollments(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Post(':id/coupons')
  assignCoupons(@Param('id') id: string, @Body() data: AssignUserCouponsDto) {
    return this.userService.assignCoupons(id, data);
  }

  @Delete(':id/coupons/:couponId')
  removeCoupon(@Param('id') id: string, @Param('couponId') couponId: string) {
    return this.userService.removeCoupon(id, couponId);
  }
}
