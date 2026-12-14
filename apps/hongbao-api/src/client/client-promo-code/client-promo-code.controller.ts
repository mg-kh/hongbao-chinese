import { Body, Controller, Delete, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientPromoCodeService } from './client-promo-code.service';
import { UseClientPromoCodeDto } from './dto/use-client-promo-code.dto';

@ApiTags('# Client - Promo code')
@ApiBearerAuth('access-token')
@Controller('promo-code')
export class ClientPromoCodeController {
  constructor(
    private readonly clientPromoCodeService: ClientPromoCodeService,
  ) {}

  @Get('my-promo-codes')
  myPromoCodes(@CurrentUser() user: User) {
    return this.clientPromoCodeService.myPromoCodes(user.id);
  }

  @Post('apply')
  create(@CurrentUser() user: User, @Body() data: UseClientPromoCodeDto) {
    return this.clientPromoCodeService.applyPromoCode(data, user.id);
  }

  @Delete('apply')
  remove(@CurrentUser() user: User, @Body() data: UseClientPromoCodeDto) {
    return this.clientPromoCodeService.removePromoCode(data, user.id);
  }
}
