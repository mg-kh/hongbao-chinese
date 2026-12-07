import { Injectable } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ValidateUserDto } from './dto/validate-user.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserByClerkId(clerkId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { clerkId },
    });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async validateUser(params: ValidateUserDto) {
    const { clerkId, email, name, imageUrl } = params;
    const existing =
      (await this.getUserByClerkId(clerkId)) ??
      (await this.getUserByEmail(email));
    if (existing) return this.syncProfile(existing, { name, imageUrl });

    return this.prisma.user.create({
      data: {
        clerkId,
        email,
        name,
        imageUrl,
        role: Role.STUDENT,
      },
    });
  }

  /**
   * Keeps the stored name / avatar in step with Clerk (e.g. the Google or
   * other OAuth profile picture). Only writes when something changed.
   */
  async syncProfile(
    user: User,
    profile: { name?: string; imageUrl?: string | null },
  ): Promise<User> {
    const data: { name?: string; imageUrl?: string | null } = {};
    if (profile.name && profile.name !== user.name) data.name = profile.name;
    if (profile.imageUrl !== undefined && profile.imageUrl !== user.imageUrl) {
      data.imageUrl = profile.imageUrl;
    }
    if (Object.keys(data).length === 0) return user;
    return this.prisma.user.update({ where: { id: user.id }, data });
  }
}
