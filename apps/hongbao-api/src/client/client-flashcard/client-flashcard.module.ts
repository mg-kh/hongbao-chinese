import { Module } from '@nestjs/common';
import { PromotionModule } from '../../promotion/promotion.module';
import { ClientFlashcardService } from './client-flashcard.service';
import { ClientFlashcardController } from './client-flashcard.controller';

@Module({
  imports: [PromotionModule],
  controllers: [ClientFlashcardController],
  providers: [ClientFlashcardService],
})
export class ClientFlashcardModule {}
