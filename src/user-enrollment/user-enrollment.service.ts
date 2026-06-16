import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  EnrollmentStatus,
  UserEnrollment,
} from '../entities/user-enrollment.entity';
import { WorkoutPlan } from '../entities/workout-plan.entity';
import { UserEnrollmentDto } from './dto/user-enrollment.dto';
import { BadRequestException, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserProgress } from '../entities/user-progress.entity';

@Injectable()
export class UserEnrollmentService {
  private readonly logger = new Logger(UserEnrollmentService.name);

  constructor(
    @InjectRepository(UserEnrollment)
    private readonly userEnrollmentRepository: Repository<UserEnrollment>,

    @InjectRepository(WorkoutPlan)
    private readonly workoutPlanRepository: Repository<WorkoutPlan>,

    @InjectRepository(UserProgress)
    private readonly userProgressRepository: Repository<UserProgress>,

    private readonly dataSource: DataSource,
  ) {}

  async enrollUser(dto: UserEnrollmentDto, accountId: string) {
    try {
      return await this.dataSource.transaction(
        async (transactionalEntityManager) => {
          const workoutPlan = await transactionalEntityManager.findOne(
            WorkoutPlan,
            {
              where: { id: dto.planId },
            },
          );
          if (!workoutPlan) {
            throw new NotFoundException(`Workout plan not found.`);
          }

          const enrollmentPayload: Partial<UserEnrollment> = {
            accountId: accountId,
            planId: dto.planId,
            status: EnrollmentStatus.ACTIVE,
            enrolledAt: new Date(),
            notes: dto.notes,
            createdAt: new Date(),
            createdBy: accountId,
          };

          const newEnrollment = await transactionalEntityManager.save(
            UserEnrollment,
            enrollmentPayload,
          );

          const userProgressPayload: Partial<UserProgress> = {
            accountId: accountId,
            planId: dto.planId,
            startDate: new Date().toISOString(),
            currentWeek: 1,
            completedDays: [],
            completed: false,
            createdAt: new Date(),
            createdBy: accountId,
          };

          await transactionalEntityManager.save(
            UserProgress,
            userProgressPayload,
          );

          return {
            status: true,
            message: 'Enrollment plan successfully',
          };
        },
      );
    } catch (error) {
      this.logger.error(`Enroll user error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot enroll user');
    }
  }

  async getUserEnrollmentIds(accountId: string) {
    try {
      const enrollments = await this.userEnrollmentRepository.find({
        where: { accountId },
        select: { planId: true },
      });

      return {
        status: true,
        message: 'User enrollment ids retrieved successfully.',
        data: enrollments,
      };
    } catch (error) {
      this.logger.error(
        `Get user enrollment ids error: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Cannot retrieve user enrollments id.');
    }
  }

  async getUserEnrollments(accountId: string) {
    try {
      const enrollments = await this.userProgressRepository.find({
        where: { accountId },
        relations: { plan: true },
      });

      return {
        status: true,
        message: 'User enrollments retrieved successfully.',
        data: enrollments,
      };
    } catch (error) {
      this.logger.error(
        `Get user enrollments error: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Cannot retrieve user enrollments.');
    }
  }

  async getCompletedDays(planId: string, accountId: string) {
    try {
      const completedDays = await this.userProgressRepository.find({
        where: { planId, accountId },
        select: { completedDays: true },
      });

      return {
        status: true,
        message: 'Get completed days successfully.',
        data: completedDays,
      };
    } catch (error) {
      this.logger.error(
        `Get completed days error: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Cannot get completed days.');
    }
  }

  
}
