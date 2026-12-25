import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { CreateReelCategoryDto } from './dto/create-reel-category.dto';
import { UpdateReelCategoryDto } from './dto/update-reel-category.dto';
import { ReelCategoryService } from './reel-category.service';

@ApiTags('Dashboard - Reel Category')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard/reel-category')
export class ReelCategoryController {
  constructor(private readonly reelCategoryService: ReelCategoryService) {}

  @Post()
  create(@Body() dto: CreateReelCategoryDto) {
    return this.reelCategoryService.create(dto);
  }

  @Get()
  findAll() {
    return this.reelCategoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reelCategoryService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReelCategoryDto) {
    return this.reelCategoryService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reelCategoryService.remove(id);
  }
}
