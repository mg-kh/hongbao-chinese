import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/auth-public.decorator';
import { BankAccountService } from '../../general/bank-account/bank-account.service';
import { ReviewFormLinkService } from '../../general/review-form-link/review-form-link.service';

@ApiTags('# Client - General')
@Controller()
export class ClientGeneralController {
  constructor(
    private readonly bankAccountService: BankAccountService,
    private readonly reviewFormLinkService: ReviewFormLinkService,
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
}
