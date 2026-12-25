import { Module } from '@nestjs/common';
import { ClientGameController } from './client-game.controller';
import { ClientGameService } from './client-game.service';

@Module({
  controllers: [ClientGameController],
  providers: [ClientGameService],
})
export class ClientGameModule {}
