import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { RevenueQueryDto } from './dto/revenue-query.dto';
import { RevenueService } from './revenue.service';

@ApiTags('Dashboard - Revenue')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/revenue')
export class RevenueController {
  constructor(private readonly revenueService: RevenueService) {}

  @Get()
  getRevenue(@Query() query: RevenueQueryDto) {
    return this.revenueService.getRevenue(query);
  }
}
