import { Module } from '@nestjs/common';
import { R2Module } from '../../r2/r2.module';
import { ClientPurchaseService } from './client-purchase.service';
import { ClientPurchaseController } from './client-purchase.controller';

@Module({
  imports: [R2Module],
  controllers: [ClientPurchaseController],
  providers: [ClientPurchaseService],
})
export class ClientPurchaseModule {}
