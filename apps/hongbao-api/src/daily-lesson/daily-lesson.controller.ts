import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { RolesGuard } from '../role/role.guard';
import { DailyLessonService } from './daily-lesson.service';
import {
  CreateDailyLessonDto,
  FilterDailyLessonDto,
  UpdateDailyLessonDto,
} from './dto/daily-lesson.dto';

// Same roles as mock tests. RolesGuard is applied here explicitly because it isn't registered globally.
@ApiTags('Dashboard - Daily Lesson')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@UseGuards(RolesGuard)
@Controller('dashboard/daily-lesson')
export class DailyLessonController {
  constructor(private readonly dailyLessonService: DailyLessonService) {}

  @Post()
  create(@Body() dto: CreateDailyLessonDto) {
    return this.dailyLessonService.create(dto);
  }

  @Get()
  findAll(@Query() query: FilterDailyLessonDto) {
    return this.dailyLessonService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.dailyLessonService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDailyLessonDto) {
    return this.dailyLessonService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.dailyLessonService.remove(id);
  }
}
