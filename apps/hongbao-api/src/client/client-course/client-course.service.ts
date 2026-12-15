import { Injectable } from '@nestjs/common';
import { map, sumBy } from 'lodash';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PromotionPricingService,
  toProductPromotion,
} from '../../promotion/promotion-pricing.service';
import { assertCourseAccess } from '../../utils/course-access';
import { successResponse } from '../../utils/response';
import selectFromResponse from '../../utils/selectFromResponse';
import { withErrorHandling } from '../../utils/withErrorHandling';

export type { CourseAccessErrorCode } from '../../utils/course-access';

@Injectable()
export class ClientCourseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PromotionPricingService,
  ) {}

  async getAllCourses() {
    return withErrorHandling(async () => {
      const res = await this.prisma.course.findMany({
        where: {
          published: true,
        },
        select: {
          ...selectFromResponse([
            'id',
            'title',
            'description',
            'imageUrl',
            'includedAssets',
            'isFree',
            'price',
            'perTime',
          ]),
          category: {
            select: { id: true, name: true },
          },
        },
      });
      return successResponse({
        data: res,
      });
    });
  }

  /**
   * Public pre-purchase preview. Lesson videos come without their `url`
   * (only the intro video is playable) - the learn endpoints serve content.
   */
  async getCourseDetail(id: string) {
    return withErrorHandling(async () => {
      const [course, priceWithPromotions] = await Promise.all([
        this.findCourseDetail(id, { withLessonVideoUrls: false }),
        this.pricing.cachedResolver(),
      ]);
      // `selectFromResponse` erases the field types; these two are selected.
      const { isFree, price } = course as {
        isFree?: boolean;
        price?: number | null;
      };
      const promotion = priceWithPromotions([
        { id, price: isFree ? 0 : (price ?? 0) },
      ]).get(id);
      return successResponse({
        data: { ...course, promotion: toProductPromotion(promotion) },
      });
    });
  }

  /**
   * Course detail for the learn pages. Paid courses need an APPROVED,
   * unexpired enrollment; otherwise a 403 with `errors.code` tells the
   * client why (expired / pending / never enrolled).
   */
  async getLearnCourseDetail(id: string, userId: string) {
    return withErrorHandling(async () => {
      await assertCourseAccess(this.prisma, userId, id);

      return successResponse({
        data: await this.findCourseDetail(id, { withLessonVideoUrls: true }),
      });
    });
  }

  private async findCourseDetail(
    id: string,
    { withLessonVideoUrls }: { withLessonVideoUrls: boolean },
  ) {
    // Postgres returns rows in no fixed order without an ORDER BY: list
    // content oldest first, title breaking same-millisecond ties (seeds).
    const byCreated = [
      { createdAt: 'asc' as const },
      { title: 'asc' as const },
    ];
    const quizSelect = {
      orderBy: { quiz: { createdAt: 'asc' as const } },
      select: {
        quiz: {
          select: selectFromResponse(['id', 'title']),
        },
      },
    };
    const course = await this.prisma.course.findUnique({
      where: {
        id,
      },
      select: {
        ...selectFromResponse([
          'id',
          'title',
          'description',
          'imageUrl',
          'includedAssets',
          'isFree',
          'price',
          'perTime',
        ]),
        // Enrolled-only content: never sent with the public preview.
        descriptionDetail: withLessonVideoUrls,
        announcement: withLessonVideoUrls,
        showAnnouncement: withLessonVideoUrls,
        // Downloadable files: enrolled-only, like descriptionDetail.
        resources: withLessonVideoUrls && {
          orderBy: { sortOrder: 'asc' as const },
          select: selectFromResponse(['id', 'title', 'fileUrl', 'fileName']),
        },
        category: {
          select: { id: true, name: true },
        },
        lessons: {
          orderBy: byCreated,
          select: {
            ...selectFromResponse(['id', 'title', 'description']),
            subLessons: {
              orderBy: byCreated,
              select: {
                ...selectFromResponse(['id', 'title', 'description']),
                quizzes: quizSelect,
                videos: {
                  where: {
                    isIntroVideo: false,
                  },
                  orderBy: byCreated,
                  select: {
                    ...selectFromResponse(['id', 'title', 'description']),
                    url: withLessonVideoUrls,
                  },
                },
              },
            },
            quizzes: quizSelect,
          },
        },
        quizzes: quizSelect,
        videos: {
          where: { isIntroVideo: true },
          orderBy: byCreated,
          select: selectFromResponse([
            'id',
            'title',
            'description',
            'url',
            'duration',
          ]),
        },
        _count: {
          select: {
            lessons: true,
          },
        },
      },
    });
    const videoCount =
      (course?.videos.length ?? 0) +
      sumBy(course?.lessons, (lesson) =>
        sumBy(lesson.subLessons, (subLesson) => subLesson.videos.length),
      );
    const lessonCount = course?._count.lessons ?? 0;
    const { showAnnouncement, ...courseFields } = course ?? {};
    const data = {
      ...courseFields,
      // A hidden announcement is not sent at all.
      ...(withLessonVideoUrls && {
        announcement: showAnnouncement ? course?.announcement : null,
      }),
      quizzes: map(course?.quizzes, 'quiz'),
      lessons: map(course?.lessons, (lesson) => ({
        ...lesson,
        quizzes: map(lesson.quizzes, 'quiz'),
        subLessons: map(lesson.subLessons, (subLesson) => ({
          ...subLesson,
          quizzes: map(subLesson.quizzes, 'quiz'),
        })),
      })),
      videoCount,
      lessonCount,
    };
    return data;
  }
}
