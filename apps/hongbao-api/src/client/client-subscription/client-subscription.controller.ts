import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { Public } from '../../auth/auth-public.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientSubscriptionService } from './client-subscription.service';
import { EnrollDto } from './dto/enroll.dto';
import { FilterLibraryDto } from './dto/filter-library.dto';

@ApiTags('# Client - Subscription')
@ApiBearerAuth('access-token')
@Controller()
export class ClientSubscriptionController {
  constructor(
    private readonly subscriptionService: ClientSubscriptionService,
  ) {}

  @Public()
  @Get('subscription-plans')
  getPlans() {
    return this.subscriptionService.getPlans();
  }

  @Get('subscription/me')
  getMine(@CurrentUser() user: User) {
    return this.subscriptionService.getMine(user.id);
  }

  @Get('subscription/library')
  getLibrary(@CurrentUser() user: User, @Query() query: FilterLibraryDto) {
    return this.subscriptionService.getLibrary(user.id, query);
  }

  @Get('subscription/enrollments')
  getEnrolledIds(@CurrentUser() user: User) {
    return this.subscriptionService.getEnrolledIds(user.id);
  }

  @Post('subscription/enrollments')
  enroll(@CurrentUser() user: User, @Body() body: EnrollDto) {
    return this.subscriptionService.enroll(user.id, body);
  }
}
