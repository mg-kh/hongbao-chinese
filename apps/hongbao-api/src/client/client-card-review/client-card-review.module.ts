import { Module } from '@nestjs/common';
import { ClientCardReviewController } from './client-card-review.controller';
import { ClientCardReviewService } from './client-card-review.service';

@Module({
  controllers: [ClientCardReviewController],
  providers: [ClientCardReviewService],
})
export class ClientCardReviewModule {}
