import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../role/role.decorator';
import { RolesGuard } from '../../role/role.guard';
import {
  CreateReviewFormLinkDto,
  UpdateReviewFormLinkDto,
} from './dto/review-form-link.dto';
import { ReviewFormLinkService } from './review-form-link.service';

// RolesGuard is applied here explicitly because it isn't registered globally.
@ApiTags('Dashboard - General - Review Form Link')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@UseGuards(RolesGuard)
@Controller('dashboard/general/review-form-link')
export class ReviewFormLinkController {
  constructor(private readonly reviewFormLinkService: ReviewFormLinkService) {}

  @Post()
  create(@Body() dto: CreateReviewFormLinkDto) {
    return this.reviewFormLinkService.create(dto);
  }

  @Get()
  findAll() {
    return this.reviewFormLinkService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewFormLinkService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReviewFormLinkDto) {
    return this.reviewFormLinkService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reviewFormLinkService.remove(id);
  }
}
