import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { minutes, seconds, ThrottlerModule } from '@nestjs/throttler';
import { ZodSerializerInterceptor, ZodValidationPipe } from 'nestjs-zod';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthGuard } from './auth/auth.guard';
import { AuthModule } from './auth/auth.module';
import { ClerkModule } from './clerk/clerk.module';
import { ClientCourseModule } from './client/client-course/client-course.module';
import { CourseModule } from './course/course.module';
import { FeedbackModule } from './feedback/feedback.module';
import { FirebaseModule } from './firebase/firebase.module';
import { LessonModule } from './lesson/lesson.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PrismaModule } from './prisma/prisma.module';
import { PurchasesModule } from './purchases/purchases.module';
import { RevenueModule } from './revenue/revenue.module';
import { DashboardOverviewModule } from './dashboard-overview/dashboard-overview.module';
import { QuestionModule } from './question/question.module';
import { QuizSectionModule } from './quiz-section/quiz-section.module';
import { QuizModule } from './quiz/quiz.module';
import { R2Module } from './r2/r2.module';
import { SubLessonModule } from './sub_lesson/sub_lesson.module';
import { CustomThrottlerGuard } from './throttler/custom-throttler.guard';
import { RolesGuard } from './role/role.guard';
import { VideoModule } from './video/video.module';
import { ClientLearningProgressModule } from './client/client-learning-progress/client-learning-progress.module';
import { PromoCodeModule } from './promo-code/promo-code.module';
import { SubscriptionPlanModule } from './subscription-plan/subscription-plan.module';
import { ClientSubscriptionModule } from './client/client-subscription/client-subscription.module';
import { PromotionModule } from './promotion/promotion.module';
import { ClientPromoCodeModule } from './client/client-promo-code/client-promo-code.module';
import { CategoryModule } from './category/category.module';
import { CardModule } from './card/card.module';
import { FlashcardModule } from './flashcard/flashcard.module';
import { ClientCardModule } from './client/client-card/client-card.module';
import { ClientFlashcardModule } from './client/client-flashcard/client-flashcard.module';
import { ClientGameModule } from './client/client-game/client-game.module';
import { ClientCardReviewModule } from './client/client-card-review/client-card-review.module';
import { ClientCategoryModule } from './client/client-category/client-category.module';
import { MockTestsModule } from './mock-tests/mock-tests.module';
import { ClientMockTestModule } from './client/client-mock-test/client-mock-test.module';
import { ShopModule } from './client/shop/shop.module';
import { ClientSearchModule } from './client/client-search/client-search.module';
import { ClientPurchaseModule } from './client/client-purchase/client-purchase.module';
import { ClientFeedbackModule } from './client/client-feedback/client-feedback.module';
import { LoggerModule } from './logger/logger.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TelegramModule } from './telegram/telegram.module';
import { TurnstileModule } from './turnstile/turnstile.module';
import { BlogModule } from './blog/blog.module';
import { BlogCategoryModule } from './blog-category/blog-category.module';
import { BlogSubCategoryModule } from './blog-sub-category/blog-sub-category.module';
import { ClientBlogModule } from './client/client-blog/client-blog.module';
import { UserModule } from './user/user.module';
import { GeneralModule } from './general/general.module';
import { ClientGeneralModule } from './client/client-general/client-general.module';
import { DailyLessonModule } from './daily-lesson/daily-lesson.module';
import { ReelModule } from './reel/reel.module';
import { ClientReelModule } from './client/client-reel/client-reel.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    LoggerModule,
    TelegramModule,
    TurnstileModule,
    // Multiple named tiers are checked on every request; a request must pass
    // ALL of them to proceed. This gives burst protection (short) as well as
    // sustained-abuse protection (medium/long) at the same time.
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: seconds(1), // 1 second window
        limit: 3, // max 3 requests per second
      },
      {
        name: 'medium',
        ttl: seconds(10), // 10 second window
        limit: 20, // max 20 requests per 10 seconds
      },
      {
        name: 'long',
        ttl: minutes(1), // 60 second window
        limit: 100, // max 100 requests per minute
      },
    ]),
    PrismaModule,
    FirebaseModule,
    AuthModule,
    ClerkModule,
    CourseModule,
    LessonModule,
    SubLessonModule,
    QuizModule,
    ClientLearningProgressModule,
    QuestionModule,
    VideoModule,
    ClientCourseModule,
    PurchasesModule,
    RevenueModule,
    DashboardOverviewModule,
    FeedbackModule,
    QuizSectionModule,
    R2Module,
    NotificationsModule,
    PromoCodeModule,
    PromotionModule,
    SubscriptionPlanModule,
    ClientSubscriptionModule,
    ClientPromoCodeModule,
    CategoryModule,
    CardModule,
    ClientCardModule,
    FlashcardModule,
    ClientFlashcardModule,
    ClientGameModule,
    ClientCardReviewModule,
    ClientCategoryModule,
    MockTestsModule,
    ClientMockTestModule,
    ShopModule,
    ClientSearchModule,
    ClientPurchaseModule,
    ClientFeedbackModule,
    BlogModule,
    BlogCategoryModule,
    BlogSubCategoryModule,
    ClientBlogModule,
    ReelModule,
    ClientReelModule,
    UserModule,
    GeneralModule,
    ClientGeneralModule,
    DailyLessonModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    // Registered AFTER AuthGuard: global APP_GUARDs run in provider
    // registration order, so req.user is already populated (when the
    // request is authenticated) by the time CustomThrottlerGuard reads it.
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
    // Last, so it sees req.user set by AuthGuard (same order as the former
    // app.useGlobalGuards registration in main.ts).
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
