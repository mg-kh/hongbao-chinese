import { Module } from '@nestjs/common';
import { R2Module } from '../r2/r2.module';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';

@Module({
  imports: [R2Module],
  controllers: [BlogController],
  providers: [BlogService],
})
export class BlogModule {}
