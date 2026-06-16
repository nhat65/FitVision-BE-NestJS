import { Module } from '@nestjs/common';
import { UserEnrollmentService } from './user-enrollment.service';
import { UserEnrollmentController } from './user-enrollment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { WorkoutPlan } from '@/entities/workout-plan.entity';
import { UserEnrollment } from '@/entities/user-enrollment.entity';
import { UserProgress } from '@/entities/user-progress.entity';

@Module({
   imports: [
      TypeOrmModule.forFeature([WorkoutPlan, UserEnrollment, UserProgress]),
      JwtModule.register({}),
    ],
  controllers: [UserEnrollmentController],
  providers: [UserEnrollmentService],
})
export class UserEnrollmentModule {}
