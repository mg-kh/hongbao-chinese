import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/auth-public.decorator';
import { ClientBlogService } from './client-blog.service';
import { FilterClientBlogDto } from './dto/filter-client-blog.dto';

@ApiTags('# Client - Blog')
@Public()
@Controller()
export class ClientBlogController {
  constructor(private readonly clientBlogService: ClientBlogService) {}

  @Get('blogs')
  findAll(@Query() query: FilterClientBlogDto) {
    return this.clientBlogService.findAll(query);
  }

  @Get('blogs/:slug')
  findOne(@Param('slug') slug: string) {
    return this.clientBlogService.findOne(slug);
  }
}
