import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ClientLearningProgressService } from './client-learning-progress.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { SubmitQuizAnswersDto } from '../client-mock-test/dto/submit-quiz-answers.dto';

@ApiTags('# Client - Learning Progress')
@ApiBearerAuth('access-token')
@Controller('learning-progress')
export class ClientLearningProgressController {
  constructor(
    private readonly clientLearningProgressService: ClientLearningProgressService,
  ) {}

  // ---------- activity ----------

  @Get('activity')
  getActivity(
    @CurrentUser() user: User,
    @Query('days') days?: string,
    @Query('year') year?: string,
  ) {
    return this.clientLearningProgressService.getActivity(
      user.id,
      Number(days),
      year === undefined ? undefined : Number(year),
    );
  }

  // ---------- video ----------
  // "completed" routes are declared before ":id" so they aren't captured as ids

  @Get('video/completed')
  getCompletedVideos(@CurrentUser() user: User) {
    return this.clientLearningProgressService.getCompletedVideos(user.id);
  }

  @Get('video/:id')
  findVideo(@Param('id') id: string, @CurrentUser() user: User) {
    return this.clientLearningProgressService.findVideo(id, user.id);
  }

  @Post('video/:id/complete')
  markVideoComplete(@Param('id') id: string, @CurrentUser() user: User) {
    return this.clientLearningProgressService.markVideoComplete(user.id, id);
  }

  // ---------- quiz ----------

  @Get('quiz/completed')
  getCompletedQuizzes(@CurrentUser() user: User) {
    return this.clientLearningProgressService.getCompletedQuizzes(user.id);
  }

  @Get('quiz/:id')
  findQuiz(@Param('id') id: string, @CurrentUser() user: User) {
    return this.clientLearningProgressService.findQuiz(id, user.id);
  }

  // A course quiz played like a mock test (sections, timed parts): served
  // without answers and graded here, which also marks it complete.

  @Get('quiz/:id/play')
  findPlayableQuiz(@Param('id') id: string, @CurrentUser() user: User) {
    return this.clientLearningProgressService.findPlayableQuiz(id, user.id);
  }

  @Post('quiz/:id/submit')
  @HttpCode(200)
  submitQuiz(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: SubmitQuizAnswersDto,
  ) {
    return this.clientLearningProgressService.submitQuiz(
      id,
      user.id,
      dto.answers,
    );
  }

  @Post('quiz/:id/complete')
  markQuizComplete(@Param('id') id: string, @CurrentUser() user: User) {
    return this.clientLearningProgressService.markQuizComplete(user.id, id);
  }
}
