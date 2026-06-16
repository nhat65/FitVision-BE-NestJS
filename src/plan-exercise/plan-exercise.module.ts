import { Module } from '@nestjs/common';
import { PlanExerciseService } from './plan-exercise.service';
import { PlanExerciseController } from './plan-exercise.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PlanExercise } from 'src/entities/plan-exercise.entity';
import { User } from 'src/entities/user.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { Account } from 'src/entities/account.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([PlanExercise, Exercise, Account, User]),
        JwtModule.register({}),
      ],
  controllers: [PlanExerciseController],
  providers: [PlanExerciseService],
})
export class PlanExerciseModule {}
