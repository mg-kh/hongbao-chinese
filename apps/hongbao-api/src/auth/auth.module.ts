import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClerkClientProvider } from '../clerk/clerk.provider';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [ConfigModule],
  providers: [AuthService, ClerkClientProvider],
  controllers: [AuthController],
  exports: [AuthService, ClerkClientProvider],
})
export class AuthModule {}
