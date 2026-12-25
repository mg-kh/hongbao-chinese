import { successResponse } from '@/utils/response';
import { withErrorHandling } from '@/utils/withErrorHandling';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type ProductKind = 'COURSE' | 'FLASHCARD' | 'MOCK_TEST';

/** Every delta compares the last PERIOD_DAYS with the window before it. */
const PERIOD_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const TOP_COURSES_LIMIT = 5;
const UNCATEGORIZED = 'Uncategorized';

const deltaPct = (current: number, previous: number) =>
  previous === 0
    ? 0
    : Math.round(((current - previous) / previous) * 1000) / 10;

@Injectable()
export class DashboardOverviewService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Everything the admin dashboard home needs, in one response. Each part is
   * a single aggregate query (counts are computed in Postgres, no rows are
   * loaded) and all of them run in parallel, so the endpoint costs one round
   * trip of the slowest query.
   *
   * Totals (students, published courses) report growth: the current total vs
   * the total PERIOD_DAYS ago, derived from `createdAt`. Revenue compares
   * APPROVED order totals by `paidAt` in the last period vs the one before.
   */
  async getOverview() {
    return withErrorHandling(async () => {
      const now = new Date();
      const periodStart = new Date(now.getTime() - PERIOD_DAYS * DAY_MS);
      const previousStart = new Date(now.getTime() - 2 * PERIOD_DAYS * DAY_MS);

      const [students, courses, revenue, pendingPurchases, breakdown, top] =
        await Promise.all([
          this.studentTotals(periodStart),
          this.publishedCourseTotals(periodStart),
          this.revenueTotals(previousStart, periodStart, now),
          this.prisma.purchase.count({ where: { status: 'PENDING' } }),
          this.categoryBreakdown(),
          this.topCourses(),
        ]);

      const byKind = (kind: ProductKind) =>
        breakdown
          .filter((r) => r.kind === kind)
          .map((r) => ({ category: r.category, count: Number(r.count) }));

      return successResponse({
        data: {
          periodDays: PERIOD_DAYS,
          currency: 'MMK',
          stats: {
            totalStudents: {
              value: students.total,
              deltaPct: deltaPct(students.total, students.before),
            },
            activeCourses: {
              value: courses.total,
              deltaPct: deltaPct(courses.total, courses.before),
            },
            revenue: {
              value: revenue.current,
              deltaPct: deltaPct(revenue.current, revenue.previous),
            },
            pendingPurchases: { value: pendingPurchases, deltaPct: 0 },
          },
          courseCategoryBreakdown: byKind('COURSE'),
          flashcardCategoryBreakdown: byKind('FLASHCARD'),
          mockTestCategoryBreakdown: byKind('MOCK_TEST'),
          topCourses: top.map((c) => ({
            id: c.id,
            title: c.title,
            learners: Number(c.learners),
          })),
        },
      });
    });
  }

  private async studentTotals(periodStart: Date) {
    const [row] = await this.prisma.$queryRaw<
      { total: bigint; before: bigint }[]
    >`
      SELECT COUNT(*)                                           AS total,
             COUNT(*) FILTER (WHERE "createdAt" < ${periodStart}) AS before
      FROM "User"
      WHERE "role" = 'STUDENT' AND "deletedAt" IS NULL
    `;
    return { total: Number(row.total), before: Number(row.before) };
  }

  private async publishedCourseTotals(periodStart: Date) {
    const [row] = await this.prisma.$queryRaw<
      { total: bigint; before: bigint }[]
    >`
      SELECT COUNT(*)                                           AS total,
             COUNT(*) FILTER (WHERE "createdAt" < ${periodStart}) AS before
      FROM "Course"
      WHERE "published" = true
    `;
    return { total: Number(row.total), before: Number(row.before) };
  }

  private async revenueTotals(
    previousStart: Date,
    periodStart: Date,
    now: Date,
  ) {
    const [row] = await this.prisma.$queryRaw<
      { current: bigint | null; previous: bigint | null }[]
    >`
      SELECT SUM("totalAmount") FILTER (WHERE "paidAt" >= ${periodStart}) AS current,
             SUM("totalAmount") FILTER (WHERE "paidAt" <  ${periodStart}) AS previous
      FROM "Purchase"
      WHERE "status" = 'APPROVED'
        AND "paidAt" >= ${previousStart} AND "paidAt" <= ${now}
    `;
    return {
      current: Number(row.current ?? 0),
      previous: Number(row.previous ?? 0),
    };
  }

  /** Published courses, flashcards and mock tests per category, in one query. */
  private categoryBreakdown() {
    return this.prisma.$queryRaw<
      { kind: ProductKind; category: string; count: bigint }[]
    >`
      SELECT 'COURSE' AS kind, COALESCE(c."name", ${UNCATEGORIZED}) AS category, COUNT(*) AS count
      FROM "Course" p LEFT JOIN "Category" c ON c."id" = p."categoryId"
      WHERE p."published" = true
      GROUP BY 2
      UNION ALL
      SELECT 'FLASHCARD', c."name", COUNT(*)
      FROM "Flashcard" p JOIN "Category" c ON c."id" = p."categoryId"
      WHERE p."published" = true
      GROUP BY 2
      UNION ALL
      SELECT 'MOCK_TEST', c."name", COUNT(*)
      FROM "MockTest" p JOIN "Category" c ON c."id" = p."categoryId"
      WHERE p."published" = true
      GROUP BY 2
      ORDER BY kind, count DESC, category
    `;
  }

  /**
   * Courses ranked by how many users finished at least one of their videos.
   * A subscription opens every course, so access says nothing about interest.
   */
  private topCourses() {
    return this.prisma.$queryRaw<
      { id: string; title: string; learners: bigint }[]
    >`
      SELECT co."id", co."title", COUNT(DISTINCT up."userId") AS learners
      FROM "UserProgress" up
      JOIN "Video" v ON v."id" = up."entityId"
      LEFT JOIN "SubLesson" sl ON sl."id" = v."subLessonId"
      LEFT JOIN "Lesson" l ON l."id" = sl."lessonId"
      JOIN "Course" co ON co."id" = COALESCE(v."courseId", l."courseId")
      WHERE up."entityType" = 'VIDEO' AND up."status" = 'COMPLETED'
      GROUP BY co."id", co."title"
      ORDER BY learners DESC, co."title"
      LIMIT ${TOP_COURSES_LIMIT}
    `;
  }
}
