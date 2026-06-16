import { Module } from '@nestjs/common';
import { ExerciseService } from './exercise.service';
import { ExerciseController } from './exercise.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Exercise } from 'src/entities/exercise.entity';
import { User } from 'src/entities/user.entity';
import { Account } from 'src/entities/account.entity';
import { PlanExercise } from '@/entities/plan-exercise.entity';

@Module({
  imports: [
      TypeOrmModule.forFeature([User, Exercise, Account, PlanExercise]),
      JwtModule.register({}),
    ],
  controllers: [ExerciseController],
  providers: [ExerciseService],
})
export class ExerciseModule {}
