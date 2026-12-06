import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { CourseController } from './course.controller';
import { CourseService } from './course.service';

@Module({
  imports: [R2Module],
  controllers: [CourseController],
  providers: [CourseService],
})
export class CourseModule {}
