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
import { AssignUserEnrollmentDto } from './dto/assign-user-enrollment.dto';
import { FilterEnrollmentDto } from './dto/filter-enrollment.dto';
import { FilterUserDto } from './dto/filter-user.dto';
import { GrantableProductQueryDto } from './dto/grantable-product-query.dto';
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

  // Keep above `:id` so "enrollments" isn't read as a user id.
  @Get('enrollments')
  findEnrollments(@Query() query: FilterEnrollmentDto) {
    return this.userService.findEnrollments(query);
  }

  // Keep above `:id` too.
  @Get('grantable-products')
  findGrantableProducts(@Query() query: GrantableProductQueryDto) {
    return this.userService.findGrantableProducts(query);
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

  @Post(':id/enrollments')
  assignEnrollment(
    @Param('id') id: string,
    @Body() data: AssignUserEnrollmentDto,
  ) {
    return this.userService.assignEnrollment(id, data);
  }

  @Delete(':id/enrollments/:enrollmentId')
  revokeEnrollment(
    @Param('id') id: string,
    @Param('enrollmentId') enrollmentId: string,
  ) {
    return this.userService.revokeEnrollment(id, enrollmentId);
  }
}
