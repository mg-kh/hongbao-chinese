import { Module } from '@nestjs/common';
import { ClientSearchController } from './client-search.controller';
import { ClientSearchService } from './client-search.service';

@Module({
  controllers: [ClientSearchController],
  providers: [ClientSearchService],
})
export class ClientSearchModule {}
