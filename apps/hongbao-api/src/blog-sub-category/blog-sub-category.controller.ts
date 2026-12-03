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
import { BlogSubCategoryService } from './blog-sub-category.service';
import { CreateBlogSubCategoryDto } from './dto/create-blog-sub-category.dto';
import { FilterBlogSubCategoryDto } from './dto/filter-blog-sub-category.dto';
import { UpdateBlogSubCategoryDto } from './dto/update-blog-sub-category.dto';

@ApiTags('Dashboard - Blog Sub-category')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard/blog-sub-category')
export class BlogSubCategoryController {
  constructor(
    private readonly blogSubCategoryService: BlogSubCategoryService,
  ) {}

  @Post()
  create(@Body() createBlogSubCategoryDto: CreateBlogSubCategoryDto) {
    return this.blogSubCategoryService.create(createBlogSubCategoryDto);
  }

  @Get()
  findAll(@Query() query: FilterBlogSubCategoryDto) {
    return this.blogSubCategoryService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.blogSubCategoryService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateBlogSubCategoryDto: UpdateBlogSubCategoryDto,
  ) {
    return this.blogSubCategoryService.update(id, updateBlogSubCategoryDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.blogSubCategoryService.remove(id);
  }
}
