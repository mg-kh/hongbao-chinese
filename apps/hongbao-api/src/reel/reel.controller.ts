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
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { CreateReelEpisodeDto } from './dto/create-reel-episode.dto';
import { CreateReelSeasonDto } from './dto/create-reel-season.dto';
import { CreateReelDto } from './dto/create-reel.dto';
import { FilterReelDto } from './dto/filter-reel.dto';
import { UpdateReelEpisodeDto } from './dto/update-reel-episode.dto';
import { UpdateReelSeasonDto } from './dto/update-reel-season.dto';
import { UpdateReelDto } from './dto/update-reel.dto';
import { ReelEpisodeService } from './reel-episode.service';
import { ReelSeasonService } from './reel-season.service';
import { ReelService } from './reel.service';

@ApiTags('Dashboard - Reel')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard/reel')
export class ReelController {
  constructor(private readonly reelService: ReelService) {}

  @Post()
  create(@Body() dto: CreateReelDto) {
    return this.reelService.create(dto);
  }

  @Get()
  findAll(@Query() query: FilterReelDto) {
    return this.reelService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reelService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReelDto) {
    return this.reelService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reelService.remove(id);
  }
}

@ApiTags('Dashboard - Reel')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard/reel-season')
export class ReelSeasonController {
  constructor(private readonly reelSeasonService: ReelSeasonService) {}

  @Post()
  create(@Body() dto: CreateReelSeasonDto) {
    return this.reelSeasonService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReelSeasonDto) {
    return this.reelSeasonService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reelSeasonService.remove(id);
  }
}

@ApiTags('Dashboard - Reel')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard/reel-episode')
export class ReelEpisodeController {
  constructor(private readonly reelEpisodeService: ReelEpisodeService) {}

  @Post()
  create(@Body() dto: CreateReelEpisodeDto) {
    return this.reelEpisodeService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reelEpisodeService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReelEpisodeDto) {
    return this.reelEpisodeService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reelEpisodeService.remove(id);
  }
}
