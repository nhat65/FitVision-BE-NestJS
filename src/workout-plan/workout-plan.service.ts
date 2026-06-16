import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Account } from 'src/entities/account.entity';
import { Exercise } from 'src/entities/exercise.entity';
import { WorkoutPlan } from 'src/entities/workout-plan.entity';
import { DataSource, Repository } from 'typeorm';
import { WorkoutPlanDto } from './dto/workout-plan.dto';
import { PlanExercise } from 'src/entities/plan-exercise.entity';
import { User } from 'src/entities/user.entity';

@Injectable()
export class WorkoutPlanService {
  private readonly logger = new Logger(WorkoutPlanService.name);
  constructor(
    @InjectRepository(Exercise)
    private readonly exerciseRepository: Repository<Exercise>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(WorkoutPlan)
    private readonly workoutPlanRepository: Repository<WorkoutPlan>,
    @InjectRepository(PlanExercise)
    private readonly planRepository: Repository<PlanExercise>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async getAll() {
    try {
      const workoutPlans = await this.workoutPlanRepository.find();

      return {
        status: true,
        message: workoutPlans.length
          ? 'Get all workout plan successfully!'
          : 'No workout plan found',
        data: workoutPlans,
      };
    } catch (error) {
      this.logger.error(
        `Get all workout plan error: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException('Cannot get all workout plan');
    }
  }

  async getAllPricing() {
    try {
      const workoutPlans = await this.workoutPlanRepository.find({
        select: {
          id: true,
          name: true,
          difficulty: true,
          isPremium: true,
          price: true,
          aiMonitoringFee: true,
        },
      });

      return {
        status: true,
        message: workoutPlans.length
          ? 'Get all workout plan price successfully!'
          : 'No workout plan found',
        data: workoutPlans,
      };
    } catch (error) {
      this.logger.error(
        `Get all workout plan price error: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException('Cannot get all workout plan price');
    }
  }

  async getDetail(id: string) {
    try {
      const workoutPlan = await this.workoutPlanRepository.findOne({
        where: { id },
        relations: { planExercises: { exercise: true } },
      });
      if (!workoutPlan) {
        throw new NotFoundException('Workout plan not found');
      }

      return {
        status: true,
        message: 'Get Workout plan detail successfully',
        data: workoutPlan,
      };
    } catch (error) {
      this.logger.error(
        `Get Workout plan detail error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get Workout plan detail');
    }
  }

  async create(data: WorkoutPlanDto, accountId: string) {
    try {
      const existingAccount = await this.accountRepository.exists({
        where: { id: accountId },
      });
      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      const existingUser = await this.userRepository.findOne({
        where: { accountId },
      });
      if (!existingUser) {
        throw new NotFoundException('User not found');
      }

      return await this.dataSource.transaction(
        async (transactionalEntityManager) => {
          const exerciseRepo =
            transactionalEntityManager.getRepository(Exercise);
          const planRepo =
            transactionalEntityManager.getRepository(PlanExercise);
          const workoutRepo =
            transactionalEntityManager.getRepository(WorkoutPlan);

          for (const exercise of data.planExercises) {
            const existingExercise = await exerciseRepo.findOne({
              where: { id: exercise.exerciseId },
            });
            if (!existingExercise) {
              throw new NotFoundException(`Exercise ${exercise.id} not found`);
            }
          }

          const workoutPayload: Partial<WorkoutPlan> = {
            ...data,
            creatorId: existingUser.id,
          };
          const newWorkout = await workoutRepo.save(workoutPayload);

          for (const exercise of data.planExercises) {
            const planPayload: Partial<PlanExercise> = {
              ...exercise,
              exerciseId: exercise.exerciseId,
              planId: newWorkout.id,
            };
            await planRepo.save(planPayload);
          }

          return {
            status: true,
            message: 'Create workout plan successfully',
          };
        },
      );
    } catch (error) {
      this.logger.error(
        `Create Workout plan error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        console.log('ehehehe');
        throw error;
      }
      throw new BadRequestException('Cannot Create Workout plan');
    }
  }

  async update(data: WorkoutPlanDto, accountId: string) {
    try {
      const existingAccount = await this.accountRepository.exists({
        where: { id: accountId },
      });
      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      const existingUser = await this.userRepository.findOne({
        where: { accountId },
      });
      if (!existingUser) {
        throw new NotFoundException('User not found');
      }

      const existingWorkoutPlan = await this.workoutPlanRepository.findOne({
        where: { id: data.id },
      });
      if (!existingWorkoutPlan) {
        throw new NotFoundException('Workout plan not found');
      }

      return await this.dataSource.transaction(
        async (transactionalEntityManager) => {
          const exerciseRepo =
            transactionalEntityManager.getRepository(Exercise);
          const planRepo =
            transactionalEntityManager.getRepository(PlanExercise);
          const workoutRepo =
            transactionalEntityManager.getRepository(WorkoutPlan);

          for (const exercise of data.planExercises) {
            const existingExercise = await exerciseRepo.findOne({
              where: { id: exercise.exerciseId },
            });
            if (!existingExercise) {
              throw new NotFoundException(`Exercise ${exercise.id} not found`);
            }

            const planPayload: Partial<PlanExercise> = {
              ...exercise,
              exerciseId: exercise.exerciseId,
              planId: data.id,
            };
            await planRepo.save({ ...existingExercise, ...planPayload });
          }

          const workoutPayload: Partial<WorkoutPlan> = {
            name: data.name,
            description: data.description,
            goals: data.goals,
            durationWeeks: data.durationWeeks,
            durationPerSession: data.durationPerSession,
            caloriesPerSession: data.caloriesPerSession,
            difficulty: data.difficulty,
            totalDays: data.totalDays,
            sessionsPerWeek: data.sessionsPerWeek,
            updatedAt: new Date(),
            updatedBy: accountId,
            creatorId: existingUser.id,
          };
          const newWorkout = await workoutRepo.save({
            ...existingWorkoutPlan,
            ...workoutPayload,
          });

          return {
            status: true,
            message: 'Create workout plan successfully',
          };
        },
      );
    } catch (error) {
      this.logger.error(
        `Create Workout plan error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        console.log('ehehehe');
        throw error;
      }
      throw new BadRequestException('Cannot Create Workout plan');
    }
  }

  async updatePricing(
    id: string,
    pricingData: { isPremium: boolean; price: number; aiMonitoringFee: number },
  ) {
    try {
      console.log(pricingData)
      const workoutPlan = await this.workoutPlanRepository.findOne({
        where: { id },
      });
      if (!workoutPlan) {
        throw new NotFoundException('Workout plan not found');
      }

      workoutPlan.isPremium = pricingData.isPremium;
      workoutPlan.price = pricingData.price;
      workoutPlan.aiMonitoringFee = pricingData.aiMonitoringFee;

      await this.workoutPlanRepository.save(workoutPlan);

      return {
        status: true,
        message: 'Update pricing successfully',
      };
    } catch (error) {
      this.logger.error(`Update pricing error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot update pricing');
    }
  }
}
