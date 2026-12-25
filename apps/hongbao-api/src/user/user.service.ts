import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type User } from '@prisma/client';
import { ADMIN_GRANT_PREFIX } from '@repo/shared';
import { randomBytes } from 'crypto';
import { format } from 'date-fns';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { paginated } from '../utils/paginated';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';
import { grantSubscription } from '../utils/subscription';
import { AssignUserPromoCodesDto } from './dto/assign-user-promo-codes.dto';
import { FilterSubscriptionDto } from './dto/filter-subscription.dto';
import { FilterUserDto } from './dto/filter-user.dto';
import { GrantSubscriptionDto } from './dto/grant-subscription.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

const userListSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  imageUrl: true,
  createdAt: true,
  subscription: { select: { expiredAt: true } },
  _count: { select: { purchases: true } },
} satisfies Prisma.UserSelect;

const subscriptionSelect = {
  id: true,
  orderNo: true,
  startedAt: true,
  expiredAt: true,
  plan: { select: { id: true, name: true } },
} satisfies Prisma.SubscriptionSelect;

const userDetailSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  imageUrl: true,
  clerkId: true,
  createdAt: true,
  subscription: { select: subscriptionSelect },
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

// e.g. ADMIN-20261211-9F3A1C7B: marks the subscription as granted by an admin.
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

  async findSubscriptions({
    search,
    status,
    page,
    limit,
  }: FilterSubscriptionDto) {
    return withErrorHandling(async () => {
      const now = new Date();
      const where: Prisma.SubscriptionWhereInput = {
        ...(status && {
          expiredAt: status === 'ACTIVE' ? { gt: now } : { lte: now },
        }),
        ...(search && {
          OR: [
            { userId: search },
            { user: { name: { contains: search, mode: 'insensitive' } } },
            { user: { email: { contains: search, mode: 'insensitive' } } },
          ],
        }),
      };

      const [items, total] = await this.prisma.$transaction([
        this.prisma.subscription.findMany({
          where,
          orderBy: { updatedAt: 'desc' },
          select: {
            ...subscriptionSelect,
            user: {
              select: { id: true, name: true, email: true, imageUrl: true },
            },
          },
          skip: (page - 1) * limit,
          take: limit,
        }),
        this.prisma.subscription.count({ where }),
      ]);
      return successResponse({ data: paginated(items, total, page, limit) });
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
   * Gives a user months of access without a purchase, by the same rules as an
   * approved order: the time stacks on whatever they have left.
   */
  async grantSubscription(userId: string, { months }: GrantSubscriptionDto) {
    return withErrorHandling(async () => {
      const subscription = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true },
        });
        if (!user) throw new NotFoundException('User not found');

        // Serialize grants per user, as purchase approval does.
        await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;

        return grantSubscription(tx, {
          userId,
          orderNo: generateAdminGrantNo(),
          planId: null,
          months,
        });
      });

      return successResponse({
        data: subscription,
        message: 'Subscription granted',
      });
    });
  }

  /** Ends a user's access now. Their orders stay in the purchase history. */
  async revokeSubscription(userId: string) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.subscription.deleteMany({
        where: { userId },
      });
      if (count === 0) {
        throw new NotFoundException('This user has no subscription');
      }
      return successResponse({ data: null, message: 'Subscription revoked' });
    });
  }
}
