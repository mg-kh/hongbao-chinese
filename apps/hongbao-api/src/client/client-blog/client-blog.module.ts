import { Module } from '@nestjs/common';
import { ClientBlogBookmarkController } from './client-blog-bookmark.controller';
import { ClientBlogBookmarkService } from './client-blog-bookmark.service';
import { ClientBlogController } from './client-blog.controller';
import { ClientBlogService } from './client-blog.service';

@Module({
  controllers: [ClientBlogController, ClientBlogBookmarkController],
  providers: [ClientBlogService, ClientBlogBookmarkService],
})
export class ClientBlogModule {}
