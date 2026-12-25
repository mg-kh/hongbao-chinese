import { successResponse } from '@/utils/response';
import selectFromResponse from '@/utils/selectFromResponse';
import { grantSubscription } from '@/utils/subscription';
import { withErrorHandling } from '@/utils/withErrorHandling';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PurchaseStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { PurchaseApproveDto } from './dto/purchase-approve.dto';
import { PurchasePaginationDto } from './dto/purchase-pagination.dto';
import { PurchaseRejectDto } from './dto/purchase-reject.dto';

@Injectable()
export class PurchasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getPurchaseList() {
    const counts = await this.prisma.purchase.groupBy({
      by: ['status'],
      _count: {
        _all: true,
      },
    });

    const approvedCount =
      counts.find((item) => item.status === 'APPROVED')?._count._all ?? 0;
    const pendingCount =
      counts.find((item) => item.status === 'PENDING')?._count._all ?? 0;
    // Admin rejections are stored as CANCELLED (see purchaseReject).
    const rejectedCount =
      counts.find((item) => item.status === 'CANCELLED')?._count._all ?? 0;

    return successResponse({
      data: {
        approvedCount,
        pendingCount,
        rejectedCount,
      },
    });
  }

  async getAllPendingApprovedCourse(query: PurchasePaginationDto) {
    return this.getPurchasesByStatus('PENDING', query);
  }

  async getAllApprovedCourse(query: PurchasePaginationDto) {
    return this.getPurchasesByStatus('APPROVED', query);
  }

  async getAllRejectedPurchases(query: PurchasePaginationDto) {
    return this.getPurchasesByStatus('CANCELLED', query);
  }

  /** One purchase with everything the dashboard detail page shows. */
  async getPurchaseDetail(id: string) {
    return withErrorHandling(async () => {
      const purchase = await this.prisma.purchase.findUnique({
        where: { id },
        include: {
          user: {
            select: selectFromResponse(['id', 'name', 'email', 'imageUrl']),
          },
          items: {
            include: {
              course: { select: selectFromResponse(['id', 'title']) },
              mockTest: { select: selectFromResponse(['id', 'title']) },
              flashcard: { select: selectFromResponse(['id', 'name']) },
              plan: { select: selectFromResponse(['id', 'name']) },
            },
            orderBy: { createdAt: 'asc' },
          },
        },
      });
      if (!purchase) {
        throw new NotFoundException('Purchase not found');
      }

      return successResponse({
        data: purchase,
      });
    });
  }

  async purchaseApprove(data: PurchaseApproveDto) {
    return withErrorHandling(async () => {
      const { purchase, granted } = await this.confirmPurchase(data.purchaseId);

      if (granted) {
        try {
          const names = purchase.items.map((item) => item.productName);
          await this.notificationsService.sendToUser(
            {
              title: 'Subscription Approved',
              body: `Your "${names.join('", "')}" subscription is active.`,
            },
            purchase.userId,
          );
        } catch {
          // Notification delivery is best-effort and must not fail the approval.
        }
      }

      return successResponse({
        data: purchase,
      });
    });
  }

  /**
   * Rejects a PENDING purchase (status -> CANCELLED) and records the reason.
   * Repeating a reject on an already-CANCELLED order is a no-op.
   */
  async purchaseReject(data: PurchaseRejectDto) {
    return withErrorHandling(async () => {
      const { count } = await this.prisma.purchase.updateMany({
        where: { id: data.purchaseId, status: 'PENDING' },
        data: { status: 'CANCELLED', rejectReason: data.reason },
      });

      const purchase = await this.prisma.purchase.findUnique({
        where: { id: data.purchaseId },
        include: { items: true },
      });
      if (!purchase) {
        throw new NotFoundException('Purchase not found');
      }
      if (count === 0 && purchase.status !== 'CANCELLED') {
        throw new BadRequestException(
          `Purchase is ${purchase.status} and cannot be rejected`,
        );
      }

      if (count > 0) {
        try {
          const names = purchase.items.map((item) => item.productName);
          await this.notificationsService.sendToUser(
            {
              title: 'Order Rejected',
              body: `Your order ${purchase.orderNo} for "${names.join('", "')}" was rejected. Reason: ${data.reason}`,
            },
            purchase.userId,
          );
        } catch {
          // Notification delivery is best-effort and must not fail the rejection.
        }
      }

      return successResponse({
        data: purchase,
      });
    });
  }

  /**
   * Marks a purchase APPROVED and starts/extends the buyer's subscription in one
   * transaction. Idempotent: only the PENDING -> APPROVED transition grants access,
   * so repeated confirmations (double clicks, retried webhooks) are no-ops.
   * Orders from before subscriptions sold single products, which grant nothing
   * any more: those are refused so the admin rejects (and refunds) them.
   */
  async confirmPurchase(purchaseId: string) {
    const granted = await this.prisma.$transaction(async (tx) => {
      const paidAt = new Date();
      const { count } = await tx.purchase.updateMany({
        where: { id: purchaseId, status: 'PENDING' },
        data: { status: 'APPROVED', paidAt },
      });
      if (count === 0) {
        return false;
      }

      const purchase = await tx.purchase.findUniqueOrThrow({
        where: { id: purchaseId },
        include: { items: true },
      });

      // Serialize grants per user so two purchases confirmed concurrently
      // can't both extend from the same expiry.
      await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${purchase.userId} FOR UPDATE`;

      for (const { planId, durationMonths, quantity } of purchase.items) {
        if (!planId || !durationMonths) {
          throw new ConflictException(
            'This order is for a product that is no longer sold on its own. Reject it and refund the buyer.',
          );
        }
        await grantSubscription(tx, {
          userId: purchase.userId,
          orderNo: purchase.orderNo,
          planId,
          months: durationMonths * quantity,
          now: paidAt,
        });
      }
      return true;
    });

    const purchase = await this.prisma.purchase.findUnique({
      where: { id: purchaseId },
      include: { items: true },
    });
    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }
    if (!granted && purchase.status !== 'APPROVED') {
      throw new BadRequestException(
        `Purchase is ${purchase.status} and cannot be confirmed`,
      );
    }

    return { purchase, granted };
  }

  private async getPurchasesByStatus(
    status: PurchaseStatus,
    query: PurchasePaginationDto,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const { search, start_date, end_date, bank_account_id } = query;

    const where: Prisma.PurchaseWhereInput = {
      status,

      ...(bank_account_id && { bankAccountId: bank_account_id }),

      ...(search && {
        OR: [
          { userId: { equals: search } },
          { orderNo: { equals: search } },
          { transactionNo: { equals: search } },
          {
            items: {
              some: {
                OR: [
                  { courseId: search },
                  { mockTestId: search },
                  { flashcardId: search },
                  { planId: search },
                ],
              },
            },
          },
          {
            user: {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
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

    const [data, total] = await this.prisma.$transaction([
      this.prisma.purchase.findMany({
        where,
        include: {
          user: {
            select: selectFromResponse(['name']),
          },
          items: {
            include: {
              course: {
                select: selectFromResponse(['title']),
              },
              mockTest: {
                select: selectFromResponse(['title']),
              },
              flashcard: {
                select: selectFromResponse(['name']),
              },
              plan: {
                select: selectFromResponse(['name']),
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),

      this.prisma.purchase.count({
        where,
      }),
    ]);

    const totalPage = Math.ceil(total / limit);

    return successResponse({
      data: {
        items: data,
        page,
        limit,
        total,
        totalPage,
      },
    });
  }
}
