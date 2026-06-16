import { Module } from '@nestjs/common';
import { UserProgressController } from './user-progress.controller';
import { UserProgressService } from './user-progress.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { WorkoutPlan } from '@/entities/workout-plan.entity';
import { UserEnrollment } from '@/entities/user-enrollment.entity';
import { UserProgress } from '@/entities/user-progress.entity';
import { UserProgressDay } from '@/entities/user-progress-days.entity';

@Module({
   imports: [
        TypeOrmModule.forFeature([WorkoutPlan, UserEnrollment, UserProgress, UserProgressDay]),
        JwtModule.register({}),
      ],
  controllers: [UserProgressController],
  providers: [UserProgressService]
})
export class UserProgressModule {}
