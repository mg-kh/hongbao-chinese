import { Module } from '@nestjs/common';
import { ClientReelController } from './client-reel.controller';
import { ClientReelService } from './client-reel.service';

@Module({
  controllers: [ClientReelController],
  providers: [ClientReelService],
})
export class ClientReelModule {}
