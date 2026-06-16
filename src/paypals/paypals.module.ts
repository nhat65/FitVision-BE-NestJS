import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PaypalsController } from './paypals.controller';
import { PaypalsService } from './paypals.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AiMonitoringSubscription } from '@/entities/ai-monitoring-subscription.entity';
import { Account } from '@/entities/account.entity';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([Account, AiMonitoringSubscription]),
    JwtModule.register({}),
  ],
  controllers: [PaypalsController],
  providers: [PaypalsService],
  exports: [PaypalsService],
})
export class PaypalsModule {}
