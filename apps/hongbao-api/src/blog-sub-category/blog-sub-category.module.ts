import { Module } from '@nestjs/common';
import { BlogSubCategoryController } from './blog-sub-category.controller';
import { BlogSubCategoryService } from './blog-sub-category.service';

@Module({
  controllers: [BlogSubCategoryController],
  providers: [BlogSubCategoryService],
})
export class BlogSubCategoryModule {}
