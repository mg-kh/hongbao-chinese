import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { activeEnrollmentWhere } from '../utils/enrollment';
import { AssignUserCouponsDto } from './dto/assign-user-coupons.dto';
import { FilterEnrollmentDto } from './dto/filter-enrollment.dto';
import { FilterUserDto } from './dto/filter-user.dto';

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
      createdAt: true,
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
      paidAt: true,
      items: { select: { id: true, productName: true } },
    },
  },
  userCoupons: {
    orderBy: { assignedAt: 'desc' },
    select: {
      assignedAt: true,
      coupon: {
        select: {
          id: true,
          code: true,
          description: true,
          discountType: true,
          discountValue: true,
          perUserLimit: true,
          isActive: true,
          startsAt: true,
          expiresAt: true,
        },
      },
    },
  },
  _count: {
    select: { enrollments: true, purchases: true, couponRedemptions: true },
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

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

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
      const user = await this.prisma.user.findUnique({
        where: { id },
        select: userDetailSelect,
      });
      if (!user) throw new NotFoundException('User not found');

      // How many times this user has redeemed each of their coupons.
      const redemptions = await this.prisma.couponRedemption.groupBy({
        by: ['couponId'],
        where: {
          userId: id,
          couponId: { in: user.userCoupons.map((uc) => uc.coupon.id) },
        },
        _count: { _all: true },
      });
      const usedBy = new Map(
        redemptions.map((r) => [r.couponId, r._count._all]),
      );

      const { userCoupons, ...rest } = user;
      return successResponse({
        data: {
          ...rest,
          coupons: userCoupons.map(({ assignedAt, coupon }) => ({
            ...coupon,
            assignedAt,
            usedCount: usedBy.get(coupon.id) ?? 0,
          })),
        },
      });
    });
  }

  async assignCoupons(userId: string, { couponIds }: AssignUserCouponsDto) {
    return withErrorHandling(async () => {
      const ids = [...new Set(couponIds)];
      const [user, found] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { id: true },
        }),
        this.prisma.coupon.count({ where: { id: { in: ids } } }),
      ]);
      if (!user) throw new NotFoundException('User not found');
      if (found !== ids.length) {
        throw new BadRequestException('One or more coupons do not exist');
      }

      const { count } = await this.prisma.userCoupon.createMany({
        data: ids.map((couponId) => ({ userId, couponId })),
        skipDuplicates: true,
      });
      return successResponse({
        data: { assigned: count },
        message: `${count} coupon(s) assigned`,
      });
    });
  }

  async removeCoupon(userId: string, couponId: string) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.userCoupon.deleteMany({
        where: { userId, couponId },
      });
      if (count === 0) {
        throw new NotFoundException('This user does not have that coupon');
      }
      return successResponse({ data: null, message: 'Coupon removed' });
    });
  }
}
