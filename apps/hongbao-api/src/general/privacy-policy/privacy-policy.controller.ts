import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../role/role.decorator';
import { RolesGuard } from '../../role/role.guard';
import {
  PrivacyPolicyLocaleParamDto,
  UpsertPrivacyPolicyDto,
} from './dto/privacy-policy.dto';
import { PrivacyPolicyService } from './privacy-policy.service';

// RolesGuard is applied here explicitly because it isn't registered globally.
@ApiTags('Dashboard - General - Privacy Policy')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@UseGuards(RolesGuard)
@Controller('dashboard/general/privacy-policy')
export class PrivacyPolicyController {
  constructor(private readonly privacyPolicyService: PrivacyPolicyService) {}

  @Get(':locale')
  findOne(@Param() { locale }: PrivacyPolicyLocaleParamDto) {
    return this.privacyPolicyService.findOne(locale);
  }

  @Put(':locale')
  upsert(
    @Param() { locale }: PrivacyPolicyLocaleParamDto,
    @Body() dto: UpsertPrivacyPolicyDto,
  ) {
    return this.privacyPolicyService.upsert(locale, dto);
  }
}
