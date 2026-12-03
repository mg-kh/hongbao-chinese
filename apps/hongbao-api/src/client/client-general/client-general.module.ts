import { Module } from '@nestjs/common';
import { GeneralModule } from '../../general/general.module';
import { ClientGeneralController } from './client-general.controller';

@Module({
  imports: [GeneralModule],
  controllers: [ClientGeneralController],
})
export class ClientGeneralModule {}
