import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { BankAccountController } from './bank-account/bank-account.controller';
import { BankAccountService } from './bank-account/bank-account.service';
import { FaqController } from './faq/faq.controller';
import { FaqService } from './faq/faq.service';
import { FestiveGreetingController } from './festive-greeting/festive-greeting.controller';
import { FestiveGreetingService } from './festive-greeting/festive-greeting.service';
import { HowItWorksVideoController } from './how-it-works-video/how-it-works-video.controller';
import { HowItWorksVideoService } from './how-it-works-video/how-it-works-video.service';
import { PrivacyPolicyController } from './privacy-policy/privacy-policy.controller';
import { PrivacyPolicyService } from './privacy-policy/privacy-policy.service';
import { ReviewFormLinkController } from './review-form-link/review-form-link.controller';
import { ReviewFormLinkService } from './review-form-link/review-form-link.service';

@Module({
  imports: [R2Module],
  controllers: [
    BankAccountController,
    ReviewFormLinkController,
    HowItWorksVideoController,
    FestiveGreetingController,
    PrivacyPolicyController,
    FaqController,
  ],
  providers: [
    BankAccountService,
    ReviewFormLinkService,
    HowItWorksVideoService,
    FestiveGreetingService,
    PrivacyPolicyService,
    FaqService,
  ],
  exports: [
    BankAccountService,
    ReviewFormLinkService,
    HowItWorksVideoService,
    FestiveGreetingService,
    PrivacyPolicyService,
    FaqService,
  ],
})
export class GeneralModule {}
