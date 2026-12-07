import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { BulkCreateFeedbackDto } from './dto/bulk-create-feedback.dto';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { FilterFeedbackDto } from './dto/filter-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';

@ApiTags('Dashboard - Feedback')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  create(@Body() createFeedbackDto: CreateFeedbackDto) {
    return this.feedbackService.create(createFeedbackDto);
  }

  /** Must stay above the `:id` routes. Used by the CSV import. */
  @Post('bulk')
  bulkCreate(@Body() bulkCreateFeedbackDto: BulkCreateFeedbackDto) {
    return this.feedbackService.bulkCreate(bulkCreateFeedbackDto);
  }

  @Get()
  findAll(@Query() query: FilterFeedbackDto) {
    return this.feedbackService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.feedbackService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateFeedbackDto: UpdateFeedbackDto,
  ) {
    return this.feedbackService.update(id, updateFeedbackDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.feedbackService.remove(id);
  }
}
