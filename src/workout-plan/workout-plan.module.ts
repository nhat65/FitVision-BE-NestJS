import { Module } from '@nestjs/common';
import { WorkoutPlanService } from './workout-plan.service';
import { WorkoutPlanController } from './workout-plan.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PlanExercise } from 'src/entities/plan-exercise.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { Account } from 'src/entities/account.entity';
import { User } from 'src/entities/user.entity';
import { WorkoutPlan } from 'src/entities/workout-plan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkoutPlan, PlanExercise, Exercise, Account, User]),
    JwtModule.register({}),
  ],
  controllers: [WorkoutPlanController],
  providers: [WorkoutPlanService],
})
export class WorkoutPlanModule {}
