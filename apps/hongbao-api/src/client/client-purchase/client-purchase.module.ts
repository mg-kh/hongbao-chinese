import { Module } from '@nestjs/common';
import { PromotionModule } from '../../promotion/promotion.module';
import { R2Module } from '../../r2/r2.module';
import { ClientPurchaseService } from './client-purchase.service';
import { ClientPurchaseController } from './client-purchase.controller';

@Module({
  imports: [PromotionModule, R2Module],
  controllers: [ClientPurchaseController],
  providers: [ClientPurchaseService],
})
export class ClientPurchaseModule {}
