import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from 'src/entities/user.entity';
import { RefreshToken } from 'src/entities/refresh-token.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Account } from 'src/entities/account.entity';
import { AiMonitoringSubscription } from '@/entities/ai-monitoring-subscription.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, RefreshToken, Account, AiMonitoringSubscription]),
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
