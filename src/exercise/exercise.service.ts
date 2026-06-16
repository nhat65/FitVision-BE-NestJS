import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exercise } from '../entities/exercise.entity';
import { ExerciseDto } from './dto/exercise.dto';
import { Account } from 'src/entities/account.entity';
import { UploadFolder } from 'src/constants/upload.constants';
import { PlanExercise } from '@/entities/plan-exercise.entity';

@Injectable()
export class ExerciseService {
  private readonly logger = new Logger(Exercise.name);
  constructor(
    @InjectRepository(PlanExercise)
    private readonly planRepository: Repository<PlanExercise>,
    @InjectRepository(Exercise)
    private readonly exerciseRepository: Repository<Exercise>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
  ) {}

  async getAll() {
    try {
      const exercises = await this.exerciseRepository.find();

      return {
        status: true,
        message: exercises.length
          ? 'Get all exercise successfully!'
          : 'No exercise found',
        data: exercises,
      };
    } catch (error) {
      this.logger.error(
        `Get all exercise error: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException('Cannot get all exercise');
    }
  }

  async getDetail(id: string) {
    try {
      const exercise = this.exerciseRepository.findOne({ where: { id } });
      if (!exercise) {
        throw new NotFoundException('exercise not found');
      }

      return {
        status: true,
        message: 'Get exercise detail successfully',
        data: exercise,
      };
    } catch (error) {
      this.logger.error(
        `Get exercise detail error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get exercise detail');
    }
  }

  async create(
    exerciseDto: ExerciseDto,
    accountId: string,
    file: Express.Multer.File,
  ) {
    try {
      const existingAccount = await this.accountRepository.exists({
        where: { id: accountId },
      });
      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      exerciseDto.videoDemoUrl = file
        ? `/public/uploads/${UploadFolder.VIDEOS}/${file.filename}`
        : '';

      const exercisePayload = {
        ...exerciseDto,
        createdBy: accountId,
      };
      const newExercise = await this.exerciseRepository.save(exercisePayload);
      return {
        status: true,
        message: 'Create exercise successfully',
        data: newExercise,
      };
    } catch (error) {
      this.logger.error(`Create exercise error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot create exercise');
    }
  }

  async update(
    exerciseDto: ExerciseDto,
    accountId: string,
    file: Express.Multer.File,
  ) {
    try {
      const existingAccount = await this.accountRepository.exists({
        where: { id: accountId },
      });
      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      const existingExercise = await this.exerciseRepository.exists({
        where: { id: exerciseDto.id },
      });
      if (!existingExercise) {
        throw new NotFoundException('Exercise not found');
      }

      exerciseDto.videoDemoUrl = file
        ? `/public/uploads/${UploadFolder.VIDEOS}/${file.filename}`
        : '';

      const exercisePayload = {
        ...exerciseDto,
        updatedBy: accountId,
      };
      const Exercise = await this.exerciseRepository.save(exercisePayload);
      return {
        status: true,
        message: 'Update exercise successfully',
        data: Exercise,
      };
    } catch (error) {
      this.logger.error(`Update exercise error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot update exercise');
    }
  }

  async delete(exerciseId: string) {
    try {
      const existingExercise = await this.exerciseRepository.findOne({
        where: { id: exerciseId },
      });
      if (!existingExercise) {
        throw new NotFoundException('Exercise not found');
      }

      const planExerciseCount = await this.planRepository.count({
        where: { exerciseId },
      });
      console.log(planExerciseCount)
      if (planExerciseCount > 0) {
        console.log("hehe")
        return {
          status: false,
          message: `Cannot delete exercise. It is being used in ${planExerciseCount} plan(s).`,
        };
      }

      await this.exerciseRepository.remove(existingExercise);

      return {
        status: true,
        message: 'Delete exercise successfully',
      };
    } catch (error) {
      this.logger.error(`Delete exercise error: ${error.message}`, error.stack);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Cannot delete exercise');
    }
  }
}
