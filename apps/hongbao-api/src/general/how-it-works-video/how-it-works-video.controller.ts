import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../role/role.decorator';
import { RolesGuard } from '../../role/role.guard';
import {
  CreateHowItWorksVideoDto,
  UpdateHowItWorksVideoDto,
} from './dto/how-it-works-video.dto';
import { HowItWorksVideoService } from './how-it-works-video.service';

// RolesGuard is applied here explicitly because it isn't registered globally.
@ApiTags('Dashboard - General - How It Works Video')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@UseGuards(RolesGuard)
@Controller('dashboard/general/how-it-works-video')
export class HowItWorksVideoController {
  constructor(
    private readonly howItWorksVideoService: HowItWorksVideoService,
  ) {}

  @Post()
  create(@Body() dto: CreateHowItWorksVideoDto) {
    return this.howItWorksVideoService.create(dto);
  }

  @Get()
  findAll() {
    return this.howItWorksVideoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.howItWorksVideoService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateHowItWorksVideoDto) {
    return this.howItWorksVideoService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.howItWorksVideoService.remove(id);
  }
}
