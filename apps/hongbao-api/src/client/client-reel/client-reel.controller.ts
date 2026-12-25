import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/auth-public.decorator';
import { ClientReelService } from './client-reel.service';
import { FilterReelFeedDto } from './dto/filter-reel-feed.dto';
import { FilterReelListDto } from './dto/filter-reel-list.dto';

@ApiTags('# Client - Reel')
@Public()
@Controller('reels')
export class ClientReelController {
  constructor(private readonly clientReelService: ClientReelService) {}

  @Get('categories')
  findCategories() {
    return this.clientReelService.findCategories();
  }

  @Get()
  findReels(@Query() query: FilterReelListDto) {
    return this.clientReelService.findReels(query);
  }

  @Get('feed')
  findFeed(@Query() query: FilterReelFeedDto) {
    return this.clientReelService.findFeed(query);
  }

  @Get(':id')
  findReel(@Param('id') id: string) {
    return this.clientReelService.findReel(id);
  }

  @Post('episodes/:id/view')
  addView(@Param('id') id: string) {
    return this.clientReelService.addView(id);
  }
}
