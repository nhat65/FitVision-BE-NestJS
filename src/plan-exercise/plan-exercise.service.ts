import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Account } from 'src/entities/account.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { PlanExercise } from 'src/entities/plan-exercise.entity';
import { User } from 'src/entities/user.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class PlanExerciseService {
  private readonly logger = new Logger(PlanExerciseService.name);
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Exercise)
    private readonly exerciseRepository: Repository<Exercise>,
    @InjectRepository(PlanExercise)
    private readonly planExerciseRepository: Repository<PlanExercise>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly dataSource: DataSource,
  ) {}

  async getExerciseOfPlan(planId: string, dayOfWeek: string) {
    try {
      const exercises = await this.planExerciseRepository.find({
        where: { planId, dayOfWeek: dayOfWeek as any },
        relations: { exercise: true },
        select: {
          exercise: { name: true, videoDemoUrl: true },
          order: true,
          sets: true,
          reps: true,
          restTime: true,
          dayOfWeek: true
        },
      });
      if (!exercises.length) {
        throw new NotFoundException('Exercise not found');
      }

      return {
        status: true,
        message: exercises.length
          ? 'Get exercises successfully!'
          : 'No exercise found',
        data: exercises,
      };
    } catch (error) {
      this.logger.error(`Get all plan error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get all plan');
    }
  }
}
