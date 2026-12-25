import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { DashboardOverviewService } from './dashboard-overview.service';

@ApiTags('Dashboard - Overview')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/overview')
export class DashboardOverviewController {
  constructor(private readonly overviewService: DashboardOverviewService) {}

  @Get()
  getOverview() {
    return this.overviewService.getOverview();
  }
}
