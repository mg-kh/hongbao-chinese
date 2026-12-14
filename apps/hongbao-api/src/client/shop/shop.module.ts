import { Module } from '@nestjs/common';
import { PromotionModule } from '../../promotion/promotion.module';
import { ShopService } from './shop.service';
import { ShopController } from './shop.controller';

@Module({
  imports: [PromotionModule],
  controllers: [ShopController],
  providers: [ShopService],
})
export class ShopModule {}
