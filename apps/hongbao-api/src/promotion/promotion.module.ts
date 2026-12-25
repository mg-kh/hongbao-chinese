import { Module } from '@nestjs/common';
import { PromotionController } from './promotion.controller';
import { PromotionPricingService } from './promotion-pricing.service';
import { PromotionService } from './promotion.service';

/**
 * Admin promotion management, plus the pricing service the storefront and
 * checkout import to apply live promotions. One instance of the pricing
 * service app-wide, so admin edits invalidate the shop's cache directly.
 */
@Module({
  controllers: [PromotionController],
  providers: [PromotionService, PromotionPricingService],
  exports: [PromotionPricingService],
})
export class PromotionModule {}
