import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth-public.decorator';
import { DailyLessonService } from './daily-lesson.service';
import { RandomDailyLessonQueryDto } from './dto/daily-lesson.dto';

@ApiTags('# Client - Daily Lesson')
@Controller('daily-lesson')
export class ClientDailyLessonController {
  constructor(private readonly dailyLessonService: DailyLessonService) {}

  /** A random active question (with its answer) for the home page "Today's
   * lesson" tab, or null. */
  @Public()
  @Get('random')
  findRandom(@Query() query: RandomDailyLessonQueryDto) {
    return this.dailyLessonService.findRandom(query.exclude);
  }
}
