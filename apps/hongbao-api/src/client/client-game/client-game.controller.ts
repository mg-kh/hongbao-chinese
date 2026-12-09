import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/auth-public.decorator';
import { ClientGameService } from './client-game.service';
import { GameWordsDto } from './dto/game-words.dto';

@ApiTags('# Client - Game')
@Controller()
export class ClientGameController {
  constructor(private readonly clientGameService: ClientGameService) {}

  @Public()
  @Get('game-levels')
  findLevels() {
    return this.clientGameService.findLevels();
  }

  @Public()
  @Get('game-words')
  findWords(@Query() query: GameWordsDto) {
    return this.clientGameService.findWords(query);
  }
}
