import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientCardService } from './client-card.service';
import { FilterClientCardDto } from './dto/filter-client-card.dto';

@ApiTags('# Client - Card')
@ApiBearerAuth('access-token')
@Controller()
export class ClientCardController {
  constructor(private readonly clientCardService: ClientCardService) {}

  // Signed-in only: cards are paid content, limited to the user's decks.
  @Get('all-cards')
  findAll(@CurrentUser() user: User, @Query() query: FilterClientCardDto) {
    return this.clientCardService.findAll(user.id, query);
  }
}
