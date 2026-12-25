import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { MockTestsService } from './mock-tests.service';
import { MockTestsController } from './mock-tests.controller';

@Module({
  imports: [R2Module],
  controllers: [MockTestsController],
  providers: [MockTestsService],
})
export class MockTestsModule {}
