import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientBlogBookmarkService } from './client-blog-bookmark.service';
import { SyncBlogBookmarksDto } from './dto/sync-blog-bookmarks.dto';

@ApiTags('# Client - Blog Bookmark')
@ApiBearerAuth('access-token')
@Controller('blog-bookmarks')
export class ClientBlogBookmarkController {
  constructor(
    private readonly clientBlogBookmarkService: ClientBlogBookmarkService,
  ) {}

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.clientBlogBookmarkService.findAll(user.id);
  }

  // Merge the bookmarks a guest saved in the browser; returns the full list.
  @Post('sync')
  sync(@CurrentUser() user: User, @Body() body: SyncBlogBookmarksDto) {
    return this.clientBlogBookmarkService.sync(user.id, body.blogIds);
  }

  // PUT/DELETE are idempotent, so a retried or double-clicked toggle is safe.
  @Put(':blogId')
  add(@CurrentUser() user: User, @Param('blogId') blogId: string) {
    return this.clientBlogBookmarkService.add(user.id, blogId);
  }

  @Delete(':blogId')
  remove(@CurrentUser() user: User, @Param('blogId') blogId: string) {
    return this.clientBlogBookmarkService.remove(user.id, blogId);
  }
}
