import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { BankAccountController } from './bank-account/bank-account.controller';
import { BankAccountService } from './bank-account/bank-account.service';
import { HowItWorksVideoController } from './how-it-works-video/how-it-works-video.controller';
import { HowItWorksVideoService } from './how-it-works-video/how-it-works-video.service';
import { ReviewFormLinkController } from './review-form-link/review-form-link.controller';
import { ReviewFormLinkService } from './review-form-link/review-form-link.service';

@Module({
  imports: [R2Module],
  controllers: [
    BankAccountController,
    ReviewFormLinkController,
    HowItWorksVideoController,
  ],
  providers: [
    BankAccountService,
    ReviewFormLinkService,
    HowItWorksVideoService,
  ],
  exports: [BankAccountService, ReviewFormLinkService, HowItWorksVideoService],
})
export class GeneralModule {}
