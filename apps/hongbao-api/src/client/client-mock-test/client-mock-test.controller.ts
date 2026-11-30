import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { Public } from '../../auth/auth-public.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientMockTestService } from './client-mock-test.service';
import { SubmitQuizAnswersDto } from './dto/submit-quiz-answers.dto';

@ApiTags('# Client - Mock Test')
@ApiBearerAuth('access-token')
@Controller()
export class ClientMockTestController {
  constructor(private readonly clientMockTestService: ClientMockTestService) {}

  @Public()
  @Get('all-mock-tests')
  @ApiQuery({ name: 'categoryId', required: false })
  getAllMockTests(@Query('categoryId') categoryId?: string) {
    return this.clientMockTestService.getAllMockTests(categoryId);
  }

  @Public()
  @Get('mock-test-detail/:id')
  getMockTestDetail(@Param('id') id: string) {
    return this.clientMockTestService.getMockTestDetail(id);
  }

  // Profile page: the test's old question sets, for enrolled users only.
  @Get('learn/mock-test-detail/:id')
  getLearnMockTestDetail(@Param('id') id: string, @CurrentUser() user: User) {
    return this.clientMockTestService.getLearnMockTestDetail(id, user.id);
  }

  // Answering playground: one question set with its sections and questions
  // (answers stripped - see the submit route).
  @Get('learn/mock-test-detail/:id/quiz/:quizId')
  getLearnMockTestQuiz(
    @Param('id') id: string,
    @Param('quizId') quizId: string,
    @CurrentUser() user: User,
  ) {
    return this.clientMockTestService.getLearnMockTestQuiz(id, quizId, user.id);
  }

  // Grades the playground's answers. Stateless: nothing is saved, so learners
  // can take the test as often as they like.
  @Post('learn/mock-test-detail/:id/quiz/:quizId/submit')
  @HttpCode(200)
  submitLearnMockTestQuiz(
    @Param('id') id: string,
    @Param('quizId') quizId: string,
    @Body() body: SubmitQuizAnswersDto,
    @CurrentUser() user: User,
  ) {
    return this.clientMockTestService.submitLearnMockTestQuiz(
      id,
      quizId,
      user.id,
      body.answers,
    );
  }
}
