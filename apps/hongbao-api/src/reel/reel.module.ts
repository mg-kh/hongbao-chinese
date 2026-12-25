import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { ReelCategoryController } from './reel-category.controller';
import { ReelCategoryService } from './reel-category.service';
import {
  ReelController,
  ReelEpisodeController,
  ReelSeasonController,
} from './reel.controller';
import { ReelEpisodeService } from './reel-episode.service';
import { ReelSeasonService } from './reel-season.service';
import { ReelService } from './reel.service';

@Module({
  imports: [R2Module],
  controllers: [
    ReelCategoryController,
    ReelController,
    ReelSeasonController,
    ReelEpisodeController,
  ],
  providers: [
    ReelCategoryService,
    ReelService,
    ReelSeasonService,
    ReelEpisodeService,
  ],
})
export class ReelModule {}
