import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type User } from '@prisma/client';
import {
  ADMIN_GRANT_PREFIX,
  GrantableProduct,
  ProductType,
} from '@repo/shared';
import { randomBytes } from 'crypto';
import { format } from 'date-fns';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import {
  activeEnrollmentWhere,
  EnrollmentProduct,
  grantEnrollment,
} from '../utils/enrollment';
import { perTimeToDurationDays } from '../utils/purchase';
import { AssignUserPromoCodesDto } from './dto/assign-user-promo-codes.dto';
import { AssignUserEnrollmentDto } from './dto/assign-user-enrollment.dto';
import { FilterEnrollmentDto } from './dto/filter-enrollment.dto';
import { FilterUserDto } from './dto/filter-user.dto';
import { GrantableProductQueryDto } from './dto/grantable-product-query.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

const userListSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  imageUrl: true,
  createdAt: true,
  _count: { select: { enrollments: true, purchases: true } },
} satisfies Prisma.UserSelect;

const productSelect = {
  course: { select: { id: true, title: true } },
  mockTest: { select: { id: true, title: true } },
  flashcard: { select: { id: true, name: true } },
} as const;

const userDetailSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  imageUrl: true,
  clerkId: true,
  createdAt: true,
  enrollments: {
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      status: true,
      orderNo: true,
      startedAt: true,
      expiredAt: true,
      ...productSelect,
    },
  },
  purchases: {
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      orderNo: true,
      status: true,
      totalAmount: true,
      currency: true,
      createdAt: true,
      items: { select: { productName: true } },
    },
  },
  userPromoCodes: {
    orderBy: { assignedAt: 'asc' },
    select: {
      assignedAt: true,
      promoCode: {
        select: {
          id: true,
          code: true,
          discountType: true,
          discountValue: true,
          perUserLimit: true,
          isActive: true,
          expiresAt: true,
        },
      },
    },
  },
} satisfies Prisma.UserSelect;

const productIdField = {
  course: 'courseId',
  'mock-test': 'mockTestId',
  flashcard: 'flashcardId',
} as const;

const enrollmentStatusWhere = (
  status: NonNullable<FilterEnrollmentDto['status']>,
  now: Date,
): Prisma.EnrollmentWhereInput => {
  if (status === 'ACTIVE') return activeEnrollmentWhere(now);
  if (status === 'PENDING') return { status: 'PENDING' };
  // EXPIRED is not written by a job, so also catch lapsed APPROVED rows.
  return {
    OR: [
      { status: 'EXPIRED' },
      { status: 'APPROVED', expiredAt: { lte: now } },
    ],
  };
};

// e.g. ADMIN-20261211-9F3A1C7B: marks the enrollment as granted by an admin.
const generateAdminGrantNo = () =>
  `${ADMIN_GRANT_PREFIX}${format(new Date(), 'yyyyMMdd')}-${randomBytes(4).toString('hex').toUpperCase()}`;

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  /**
   * Changes a user's role. Our database is the source of truth: it is saved
   * first, then copied to Clerk (publicMetadata.role) so the web app's page
   * checks see it once the user's session token refreshes (about a minute).
   * If the copy to Clerk fails, the change still stands: AuthGuard repairs
   * Clerk on the user's next request. `clerkSynced` tells the admin which.
   */
  async updateRole(actor: User, id: string, { role }: UpdateUserRoleDto) {
    return withErrorHandling(async () => {
      if (actor.id === id) {
        // Stops an admin locking themselves out of the dashboard.
        throw new BadRequestException("You can't change your own role");
      }
      const user = await this.prisma.user.update({
        where: { id },
        data: { role },
      });

      let clerkSynced = true;
      try {
        await this.authService.pushRoleToClerk(user);
      } catch (error) {
        clerkSynced = false;
        this.logger.warn(
          { err: error as Error },
          `Role of user ${user.id} saved, but not copied to Clerk`,
        );
      }

      return successResponse({
        data: { id: user.id, role: user.role, clerkSynced },
        message: 'Role updated',
      });
    });
  }

  async findAll({
    search,
    role,
    start_date,
    end_date,
    page,
    limit,
  }: FilterUserDto) {
    return withErrorHandling(async () => {
      const where: Prisma.UserWhereInput = {
        ...(role && { role }),
        ...(search && {
          OR: [
            { id: search },
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
        ...((start_date || end_date) && {
          createdAt: {
            ...(start_date && {
              gte: new Date(`${start_date}T00:00:00.000Z`),
            }),
            ...(end_date && {
              lte: new Date(`${end_date}T23:59:59.999Z`),
            }),
          },
        }),
      };
      const [items, total] = await this.prisma.$transaction([
        this.prisma.user.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          select: userListSelect,
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.user.count({ where }),
      ]);
      return successResponse({
        data: {
          items,
          page,
          limit,
          total,
          totalPage: Math.ceil(total / limit),
        },
      });
    });
  }

  async findEnrollments({
    search,
    type,
    productId,
    status,
    page,
    limit,
  }: FilterEnrollmentDto) {
    return withErrorHandling(async () => {
      const now = new Date();
      // Separate AND entries so the status and search ORs don't collide.
      const and: Prisma.EnrollmentWhereInput[] = [];
      if (status) and.push(enrollmentStatusWhere(status, now));
      if (type) {
        const field = productIdField[type];
        and.push({ [field]: productId ? productId : { not: null } });
      } else if (productId) {
        and.push({
          OR: [
            { courseId: productId },
            { mockTestId: productId },
            { flashcardId: productId },
          ],
        });
      }
      if (search) {
        and.push({
          OR: [
            { userId: search },
            { user: { name: { contains: search, mode: 'insensitive' } } },
            { user: { email: { contains: search, mode: 'insensitive' } } },
          ],
        });
      }
      const where: Prisma.EnrollmentWhereInput = { AND: and };

      const [items, total] = await this.prisma.$transaction([
        this.prisma.enrollment.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            status: true,
            orderNo: true,
            startedAt: true,
            expiredAt: true,
            createdAt: true,
            user: {
              select: { id: true, name: true, email: true, imageUrl: true },
            },
            ...productSelect,
          },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.enrollment.count({ where }),
      ]);
      return successResponse({
        data: {
          items,
          page,
          limit,
          total,
          totalPage: Math.ceil(total / limit),
        },
      });
    });
  }

  async findOne(id: string) {
    return withErrorHandling(async () => {
      // Both run at once: redemptions are counted per promo code for all of the
      // user's promo codes, which also gives the total without a separate count.
      const [user, redemptions] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id },
          select: userDetailSelect,
        }),
        this.prisma.promoCodeRedemption.groupBy({
          by: ['promoCodeId'],
          where: { userId: id },
          _count: { _all: true },
        }),
      ]);
      if (!user) throw new NotFoundException('User not found');

      const usedBy = new Map(
        redemptions.map((r) => [r.promoCodeId, r._count._all]),
      );
      const redeemedCount = redemptions.reduce(
        (sum, r) => sum + r._count._all,
        0,
      );

      const { userPromoCodes, ...rest } = user;
      return successResponse({
        data: {
          ...rest,
          redeemedCount,
          promoCodes: userPromoCodes.map(({ assignedAt, promoCode }) => ({
            ...promoCode,
            assignedAt,
            usedCount: usedBy.get(promoCode.id) ?? 0,
          })),
        },
      });
    });
  }

  async assignPromoCodes(
    userId: string,
    { promoCodeIds }: AssignUserPromoCodesDto,
  ) {
    return withErrorHandling(async () => {
      const ids = [...new Set(promoCodeIds)];
      const [user, found] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { id: true },
        }),
        this.prisma.promoCode.count({ where: { id: { in: ids } } }),
      ]);
      if (!user) throw new NotFoundException('User not found');
      if (found !== ids.length) {
        throw new BadRequestException('One or more promo codes do not exist');
      }

      const { count } = await this.prisma.userPromoCode.createMany({
        data: ids.map((promoCodeId) => ({ userId, promoCodeId })),
        skipDuplicates: true,
      });
      return successResponse({
        data: { assigned: count },
        message: `${count} promo code(s) assigned`,
      });
    });
  }

  async removePromoCode(userId: string, promoCodeId: string) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.userPromoCode.deleteMany({
        where: { userId, promoCodeId },
      });
      if (count === 0) {
        throw new NotFoundException('This user does not have that promo code');
      }
      return successResponse({ data: null, message: 'Promo code removed' });
    });
  }

  /**
   * Gives a user access to one product without a purchase. Uses the same
   * rules as an approved purchase: timed access stacks on what is left and
   * lifetime access is never shortened.
   */
  async assignEnrollment(
    userId: string,
    { productType, productId, months }: AssignUserEnrollmentDto,
  ) {
    return withErrorHandling(async () => {
      const found = await this.findGrantableProduct(productType, productId);
      if (!found) throw new NotFoundException('Product not found');

      // Omitted months = the product's own period (flashcards are lifetime).
      const days =
        months === undefined
          ? perTimeToDurationDays(found.perTime)
          : perTimeToDurationDays(months);

      const enrollment = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true },
        });
        if (!user) throw new NotFoundException('User not found');

        // Serialize grants per user, as purchase approval does.
        await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

        return grantEnrollment(tx, {
          userId,
          orderNo: generateAdminGrantNo(),
          product: found.product,
          days,
        });
      });

      return successResponse({
        data: enrollment,
        message: `Access to ${found.title} granted`,
      });
    });
  }

  /** Light list (id, title, published, period) for the assign dialog. */
  async findGrantableProducts({ type }: GrantableProductQueryDto) {
    return withErrorHandling(async () => {
      let data: GrantableProduct[];
      if (type === ProductType.FLASHCARD) {
        const rows = await this.prisma.flashcard.findMany({
          orderBy: { name: 'asc' },
          select: { id: true, name: true, published: true },
        });
        data = rows.map(({ name, ...r }) => ({
          ...r,
          title: name,
          perTime: null,
        }));
      } else {
        const select = {
          id: true,
          title: true,
          published: true,
          perTime: true,
        } as const;
        data =
          type === ProductType.COURSE
            ? await this.prisma.course.findMany({
                orderBy: { title: 'asc' },
                select,
              })
            : await this.prisma.mockTest.findMany({
                orderBy: { title: 'asc' },
                select,
              });
      }
      return successResponse({ data });
    });
  }

  /** Removes a user's access to one product (the enrollment row). */
  async revokeEnrollment(userId: string, enrollmentId: string) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.enrollment.deleteMany({
        where: { id: enrollmentId, userId },
      });
      if (count === 0) {
        throw new NotFoundException('This user does not have that enrollment');
      }
      return successResponse({ data: null, message: 'Access revoked' });
    });
  }

  /** Any course / mock test / flashcard, published or not. */
  private async findGrantableProduct(
    productType: AssignUserEnrollmentDto['productType'],
    id: string,
  ): Promise<{
    product: EnrollmentProduct;
    title: string;
    perTime: number | null;
  } | null> {
    if (productType === ProductType.COURSE) {
      const course = await this.prisma.course.findUnique({
        where: { id },
        select: { title: true, perTime: true },
      });
      return course && { product: { courseId: id }, ...course };
    }
    if (productType === ProductType.MOCK_TEST) {
      const mockTest = await this.prisma.mockTest.findUnique({
        where: { id },
        select: { title: true, perTime: true },
      });
      return mockTest && { product: { mockTestId: id }, ...mockTest };
    }
    const flashcard = await this.prisma.flashcard.findUnique({
      where: { id },
      select: { name: true },
    });
    return (
      flashcard && {
        product: { flashcardId: id },
        title: flashcard.name,
        perTime: null,
      }
    );
  }
}
