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
  CreateFestiveGreetingDto,
  UpdateFestiveGreetingDto,
} from './dto/festive-greeting.dto';
import { FestiveGreetingService } from './festive-greeting.service';

// RolesGuard is applied here explicitly because it isn't registered globally.
@ApiTags('Dashboard - General - Festive Greeting')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@UseGuards(RolesGuard)
@Controller('dashboard/general/festive-greeting')
export class FestiveGreetingController {
  constructor(
    private readonly festiveGreetingService: FestiveGreetingService,
  ) {}

  @Post()
  create(@Body() dto: CreateFestiveGreetingDto) {
    return this.festiveGreetingService.create(dto);
  }

  @Get()
  findAll() {
    return this.festiveGreetingService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.festiveGreetingService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFestiveGreetingDto) {
    return this.festiveGreetingService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.festiveGreetingService.remove(id);
  }
}
