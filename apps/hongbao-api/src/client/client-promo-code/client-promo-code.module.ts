import { Module } from '@nestjs/common';
import { ClientPromoCodeService } from './client-promo-code.service';
import { ClientPromoCodeController } from './client-promo-code.controller';

@Module({
  controllers: [ClientPromoCodeController],
  providers: [ClientPromoCodeService],
})
export class ClientPromoCodeModule {}
