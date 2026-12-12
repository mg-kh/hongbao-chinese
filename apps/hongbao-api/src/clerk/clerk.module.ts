import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ClerkController } from './clerk.controller';

// The Clerk client ('ClerkClient') is provided by AuthModule, which needs it
// to create users on their first API call; this module uses it from there.
@Module({
  imports: [AuthModule],
  controllers: [ClerkController],
})
export class ClerkModule {}
