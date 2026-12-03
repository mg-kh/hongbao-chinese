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
import { Role, type User } from '@prisma/client';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Roles } from '../role/role.decorator';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { FilterBlogDto } from './dto/filter-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@ApiTags('Dashboard - Blog')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard/blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Post()
  create(@CurrentUser() user: User, @Body() createBlogDto: CreateBlogDto) {
    return this.blogService.create(user.id, createBlogDto);
  }

  @Get()
  findAll(@Query() query: FilterBlogDto) {
    return this.blogService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBlogDto: UpdateBlogDto) {
    return this.blogService.update(id, updateBlogDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.blogService.remove(id);
  }
}
