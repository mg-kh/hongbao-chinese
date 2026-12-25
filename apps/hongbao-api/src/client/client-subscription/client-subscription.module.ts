import { Module } from '@nestjs/common';
import { PromotionModule } from '../../promotion/promotion.module';
import { ClientSubscriptionController } from './client-subscription.controller';
import { ClientSubscriptionService } from './client-subscription.service';

@Module({
  imports: [PromotionModule],
  controllers: [ClientSubscriptionController],
  providers: [ClientSubscriptionService],
})
export class ClientSubscriptionModule {}
