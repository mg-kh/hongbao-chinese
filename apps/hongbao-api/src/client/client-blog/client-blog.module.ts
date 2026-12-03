import { Module } from '@nestjs/common';
import { ClientBlogController } from './client-blog.controller';
import { ClientBlogService } from './client-blog.service';

@Module({
  controllers: [ClientBlogController],
  providers: [ClientBlogService],
})
export class ClientBlogModule {}
