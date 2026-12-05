import { Module } from '@nestjs/common';
import { ClientDailyLessonController } from './client-daily-lesson.controller';
import { DailyLessonController } from './daily-lesson.controller';
import { DailyLessonService } from './daily-lesson.service';

@Module({
  controllers: [DailyLessonController, ClientDailyLessonController],
  providers: [DailyLessonService],
})
export class DailyLessonModule {}
