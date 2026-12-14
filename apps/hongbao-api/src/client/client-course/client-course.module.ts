import { Module } from '@nestjs/common';
import { PromotionModule } from '../../promotion/promotion.module';
import { ClientCourseController } from './client-course.controller';
import { ClientCourseService } from './client-course.service';

@Module({
  imports: [PromotionModule],
  controllers: [ClientCourseController],
  providers: [ClientCourseService],
})
export class ClientCourseModule {}
