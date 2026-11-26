import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { Public } from '../../auth/auth-public.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientMockTestService } from './client-mock-test.service';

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

  // Answering playground: one question set with its sections and questions.
  @Get('learn/mock-test-detail/:id/quiz/:quizId')
  getLearnMockTestQuiz(
    @Param('id') id: string,
    @Param('quizId') quizId: string,
    @CurrentUser() user: User,
  ) {
    return this.clientMockTestService.getLearnMockTestQuiz(id, quizId, user.id);
  }
}
