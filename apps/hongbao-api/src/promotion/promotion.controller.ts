import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { AssignPromotionItemsDto } from './dto/assign-promotion-items.dto';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { FilterPromotionDto } from './dto/filter-promotion.dto';
import { PromotableProductQueryDto } from './dto/promotable-product-query.dto';
import { RemovePromotionItemsDto } from './dto/remove-promotion-items.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { PromotionService } from './promotion.service';

@ApiTags('Dashboard - Promotion')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/promotion')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Get()
  findAll(@Query() query: FilterPromotionDto) {
    return this.promotionService.findAll(query);
  }

  /** Products that can be put on promotion (declared before `:id`). */
  @Get('products')
  findPromotableProducts(@Query() query: PromotableProductQueryDto) {
    return this.promotionService.findPromotableProducts(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.promotionService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePromotionDto) {
    return this.promotionService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePromotionDto,
  ) {
    return this.promotionService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.promotionService.remove(id);
  }

  /** Bulk: put one or many products on this promotion. */
  @Post(':id/items')
  assignItems(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignPromotionItemsDto,
  ) {
    return this.promotionService.assignItems(id, dto);
  }

  /** Bulk: take products off this promotion. */
  @Delete(':id/items')
  removeItems(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RemovePromotionItemsDto,
  ) {
    return this.promotionService.removeItems(id, dto);
  }
}
