import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/auth-public.decorator';
import { BankAccountService } from '../../general/bank-account/bank-account.service';
import { FaqLocaleParamDto } from '../../general/faq/dto/faq.dto';
import { FaqService } from '../../general/faq/faq.service';
import { FestiveGreetingService } from '../../general/festive-greeting/festive-greeting.service';
import { FilterPublicHowItWorksVideoDto } from '../../general/how-it-works-video/dto/how-it-works-video.dto';
import { HowItWorksVideoService } from '../../general/how-it-works-video/how-it-works-video.service';
import { PrivacyPolicyLocaleParamDto } from '../../general/privacy-policy/dto/privacy-policy.dto';
import { PrivacyPolicyService } from '../../general/privacy-policy/privacy-policy.service';
import { ReviewFormLinkService } from '../../general/review-form-link/review-form-link.service';

@ApiTags('# Client - General')
@Controller()
export class ClientGeneralController {
  constructor(
    private readonly bankAccountService: BankAccountService,
    private readonly reviewFormLinkService: ReviewFormLinkService,
    private readonly howItWorksVideoService: HowItWorksVideoService,
    private readonly festiveGreetingService: FestiveGreetingService,
    private readonly privacyPolicyService: PrivacyPolicyService,
    private readonly faqService: FaqService,
  ) {}

  /** Active accounts shown at checkout for the transfer. */
  @Public()
  @Get('bank-accounts')
  findBankAccounts() {
    return this.bankAccountService.findActive();
  }

  @Public()
  @Get('review-form-links')
  findReviewFormLinks() {
    return this.reviewFormLinkService.findActive();
  }

  /**
   * Active tutorial videos for the public /how-it-works page.
   * `?homePage=true` returns only those flagged for the home page section.
   */
  @Public()
  @Get('how-it-works-videos')
  findHowItWorksVideos(@Query() query: FilterPublicHowItWorksVideoDto) {
    return this.howItWorksVideoService.findActive(query);
  }

  /** Greeting running today (Myanmar time) for the home page banner, or null. */
  @Public()
  @Get('festive-greeting')
  findCurrentFestiveGreeting() {
    return this.festiveGreetingService.findCurrent();
  }

  /** Privacy policy for a site locale, or null when none has been written. */
  @Public()
  @Get('privacy-policy/:locale')
  findPrivacyPolicy(@Param() { locale }: PrivacyPolicyLocaleParamDto) {
    return this.privacyPolicyService.findPublished(locale);
  }

  /** Active home page FAQ for a site locale; empty when none are set. */
  @Public()
  @Get('faqs/:locale')
  findFaqs(@Param() { locale }: FaqLocaleParamDto) {
    return this.faqService.findActive(locale);
  }
}
