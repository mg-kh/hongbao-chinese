import { Module } from '@nestjs/common';
import { PromotionModule } from '../../promotion/promotion.module';
import { ClientMockTestController } from './client-mock-test.controller';
import { ClientMockTestService } from './client-mock-test.service';

@Module({
  imports: [PromotionModule],
  controllers: [ClientMockTestController],
  providers: [ClientMockTestService],
})
export class ClientMockTestModule {}
