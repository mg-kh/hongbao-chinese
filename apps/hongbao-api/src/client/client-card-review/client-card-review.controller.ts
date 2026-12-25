import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientCardReviewService } from './client-card-review.service';
import { ReviewCardDto } from './dto/review-card.dto';

@ApiTags('# Client - Card Review')
@ApiBearerAuth('access-token')
@Controller('card-review')
export class ClientCardReviewController {
  constructor(
    private readonly clientCardReviewService: ClientCardReviewService,
  ) {}

  // Save an Again / Hard / Good / Easy rating; returns the card's new
  // schedule (when it appears again). Cards and their current review state
  // are read through `my-flashcards`.
  @Post()
  review(@CurrentUser() user: User, @Body() body: ReviewCardDto) {
    return this.clientCardReviewService.review(user.id, body);
  }
}
