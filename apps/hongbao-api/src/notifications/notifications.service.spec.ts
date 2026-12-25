import { type FirebaseService } from '../firebase/firebase.service';
import { type PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from './notifications.service';

describe('NotificationsService.removeNotiToken (M5)', () => {
  const prisma = { fcmToken: { deleteMany: jest.fn() } };
  const service = new NotificationsService(
    prisma as unknown as PrismaService,
    {} as FirebaseService,
  );

  beforeEach(() => jest.resetAllMocks());

  it("removes only the signed-in user's own token", async () => {
    prisma.fcmToken.deleteMany.mockResolvedValue({ count: 1 });

    await expect(
      service.removeNotiToken({ token: 'fcm-1' }, 'u1'),
    ).resolves.toEqual({ removed: true });
    expect(prisma.fcmToken.deleteMany).toHaveBeenCalledWith({
      where: { token: 'fcm-1', userId: 'u1' },
    });
  });

  it('reports when there was nothing to remove', async () => {
    prisma.fcmToken.deleteMany.mockResolvedValue({ count: 0 });

    await expect(
      service.removeNotiToken({ token: 'fcm-other' }, 'u1'),
    ).resolves.toEqual({ removed: false });
  });
});
