import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { FlashcardService } from './flashcard.service';
import { FlashcardController } from './flashcard.controller';

@Module({
  imports: [R2Module],
  controllers: [FlashcardController],
  providers: [FlashcardService],
})
export class FlashcardModule {}
