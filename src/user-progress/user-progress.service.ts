import { UserEnrollment } from '@/entities/user-enrollment.entity';
import { UserProgress } from '@/entities/user-progress.entity';
import { UserProgressDay } from '@/entities/user-progress-days.entity';
import { WorkoutPlan } from '@/entities/workout-plan.entity';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class UserProgressService {
  private readonly logger = new Logger(UserProgressService.name);

  constructor(
    @InjectRepository(UserEnrollment)
    private readonly userEnrollmentRepository: Repository<UserEnrollment>,

    @InjectRepository(WorkoutPlan)
    private readonly workoutPlanRepository: Repository<WorkoutPlan>,

    @InjectRepository(UserProgress)
    private readonly userProgressRepository: Repository<UserProgress>,

    @InjectRepository(UserProgressDay)
    private readonly userProgressDayRepository: Repository<UserProgressDay>,

    private readonly dataSource: DataSource,
  ) {}

  async userProgress(accountId: string) {
    try {
      const userProgress = await this.userProgressRepository.find({
        where: { accountId },
        relations: ['plan'],
      });
      if (!userProgress.length) {
        throw new NotFoundException();
      }

      return {
        status: true,
        message: 'Get user progress successfully',
        data: userProgress,
      };
    } catch (error) {
      this.logger.error(
        `Get user progress error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot Get user progress');
    }
  }

  async completeDay(data: any, accountId: string) {
    try {
      const { dayNumber, totalCalories, totalTime, planId } = data;

      const workoutPlan = await this.workoutPlanRepository.findOne({
        where: { id: planId },
      });

      if (!workoutPlan) {
        throw new NotFoundException(`Workout plan not found.`);
      }

      const userProgress = await this.userProgressRepository.findOne({
        where: { planId, accountId },
      });

      if (!userProgress) {
        throw new NotFoundException(`User progress not found.`);
      }

      const weekNumber = this.calculateWeekNumber(
        dayNumber,
        workoutPlan.sessionsPerWeek,
      );

      let progressDay = await this.userProgressDayRepository.findOne({
        where: {
          userProgressId: userProgress.id,
          dayNumber,
          weekNumber,
        },
      });

      if (!progressDay) {
        progressDay = this.userProgressDayRepository.create({
          userProgressId: userProgress.id,
          dayNumber,
          weekNumber,
          totalCalories: totalCalories || 0,
          totalTime: totalTime || 0,
          completed: true,
          completedAt: new Date(),
          createdBy: accountId,
          updatedBy: accountId,
        });
      } else {
        progressDay.totalCalories = totalCalories || progressDay.totalCalories;
        progressDay.totalTime = totalTime || progressDay.totalTime;
        progressDay.completed = true;
        progressDay.completedAt = new Date();
        progressDay.updatedBy = accountId;
      }

      await this.userProgressDayRepository.save(progressDay);

      if (userProgress.currentWeek < weekNumber) {
        userProgress.currentWeek = weekNumber;
        await this.userProgressRepository.save(userProgress);
      }

      return {
        status: true,
        message: 'Complete day successfully.',
        data: {
          ...progressDay,
          sessionsPerWeek: workoutPlan.sessionsPerWeek,
          totalWeeks: workoutPlan.durationWeeks,
        },
      };
    } catch (error) {
      this.logger.error(`Complete day error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot complete days.');
    }
  }

  private calculateWeekNumber(
    dayNumber: number,
    sessionsPerWeek: number,
  ): number {
    return Math.ceil(dayNumber / sessionsPerWeek);
  }

  async getWeeklyStats(accountId: string, weekDate: string) {
    try {
      // Parse the date to get the start of week (Sunday)
      const date = new Date(weekDate);
      if (isNaN(date.getTime())) {
        throw new BadRequestException('Invalid date format. Use YYYY-MM-DD');
      }

      // Get Sunday of the week
      const startDate = new Date(date);
      const dayOfWeek = startDate.getDay();
      const diff = startDate.getDate() - dayOfWeek;
      startDate.setDate(diff);
      startDate.setHours(0, 0, 0, 0);

      // Get Saturday (end of week)
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);

      // Get all user progress records for this account
      const userProgress = await this.userProgressRepository.find({
        where: { accountId },
      });

      if (!userProgress.length) {
        throw new NotFoundException('User progress not found');
      }

      // Get all progress days in the date range
      const progressDays = await this.userProgressDayRepository
        .createQueryBuilder('pd')
        .where('pd.userProgressId IN (:...userProgressIds)', {
          userProgressIds: userProgress.map((p) => p.id),
        })
        .andWhere('pd.completed_at >= :startDate', { startDate })
        .andWhere('pd.completed_at <= :endDate', { endDate })
        .getMany();

      // Initialize week data
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const weekData = daysOfWeek.map((day, index) => ({
        day,
        workouts: 0,
        calories: 0,
      }));

      // Group progress days by day of week
      progressDays.forEach((progressDay) => {
        if (progressDay.completedAt) {
          const dayOfWeekIndex = new Date(progressDay.completedAt).getDay();
          weekData[dayOfWeekIndex].workouts += 1;
          weekData[dayOfWeekIndex].calories += progressDay.totalCalories || 0;
        }
      });

      return {
        status: true,
        message: 'Get weekly stats successfully',
        data: weekData,
      };
    } catch (error) {
      this.logger.error(
        `Get weekly stats error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get weekly stats');
    }
  }

  async getLast4WeeksStats(accountId: string) {
    try {
      // Get all user progress records for this account
      const userProgress = await this.userProgressRepository.find({
        where: { accountId },
      });

      if (!userProgress.length) {
        throw new NotFoundException('User progress not found');
      }

      // Get all progress days for this user, ordered by completed date descending
      const progressDays = await this.userProgressDayRepository
        .createQueryBuilder('pd')
        .where('pd.userProgressId IN (:...userProgressIds)', {
          userProgressIds: userProgress.map((p) => p.id),
        })
        .andWhere('pd.completed_at IS NOT NULL')
        .orderBy('pd.completed_at', 'DESC')
        .getMany();

      if (!progressDays.length) {
        throw new NotFoundException('No completed workouts found');
      }

      // Group by week number and calculate total time for each week
      const weekStatsMap = new Map<number, number>();

      progressDays.forEach((day) => {
        if (day.completedAt) {
          const weekNumber = day.weekNumber;
          const currentTotal = weekStatsMap.get(weekNumber) || 0;
          weekStatsMap.set(weekNumber, currentTotal + (day.totalTime || 0));
        }
      });

      // Get the 4 most recent weeks
      const sortedWeeks = Array.from(weekStatsMap.keys())
        .sort((a, b) => b - a)
        .slice(0, 4)
        .reverse();

      // Format response
      const last4Weeks = sortedWeeks.map((weekNum, index) => ({
        week: `Week ${index + 1}`,
        minutes: weekStatsMap.get(weekNum) || 0,
      }));

      return {
        status: true,
        message: 'Get last 4 weeks stats successfully',
        data: last4Weeks,
      };
    } catch (error) {
      this.logger.error(
        `Get last 4 weeks stats error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get last 4 weeks stats');
    }
  }

  async getProgressSummary(accountId: string) {
    try {
      // Get all user progress records for this account
      const userProgressList = await this.userProgressRepository.find({
        where: { accountId },
        relations: ['plan'],
      });
      if (!userProgressList.length) {
        throw new NotFoundException('User progress not found');
      }

      // Get all progress days for this user
      const progressDays = await this.userProgressDayRepository
        .createQueryBuilder('pd')
        .where('pd.userProgressId IN (:...userProgressIds)', {
          userProgressIds: userProgressList.map((p) => p.id),
        })
        .andWhere('pd.completed = true')
        .getMany();

      if (!progressDays.length) {
        return {
          status: true,
          message: 'Get progress summary successfully',
          data: {
            totalWorkouts: 0,
            totalMinutes: 0,
            totalCalories: 0,
            workoutsThisWeek: 0,
          },
        };
      }

      // Calculate total workouts
      const totalWorkouts = progressDays.length;

      // Calculate total time in seconds and convert to minutes (chỉ lấy phần nguyên)
      const totalSeconds = progressDays.reduce(
        (sum, day) => sum + (day.totalTime || 0),
        0,
      );
      const totalMinutes = Math.floor(totalSeconds / 60);

      // Calculate total calories
      const totalCalories = progressDays.reduce(
        (sum, day) => sum + (day.totalCalories || 0),
        0,
      );

      // Calculate workouts this week (from Monday to Sunday)
      const workoutsThisWeek = this.calculateWorkoutsThisWeek(progressDays);

      return {
        status: true,
        message: 'Get progress summary successfully',
        data: {
          totalWorkouts,
          totalMinutes,
          totalCalories,
          workoutsThisWeek,
        },
      };
    } catch (error) {
      this.logger.error(
        `Get progress summary error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get progress summary');
    }
  }

  private calculateWorkoutsThisWeek(progressDays: UserProgressDay[]): number {
    const now = new Date();

    // Get current date
    const currentDate = new Date(now);

    // Calculate Monday of current week
    const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // If Sunday, go back 6 days; else go back (dayOfWeek - 1) days
    const monday = new Date(currentDate);
    monday.setDate(currentDate.getDate() - diffToMonday);
    monday.setHours(0, 0, 0, 0);

    // Calculate Sunday of current week
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    // Count workouts completed this week
    const workoutsThisWeek = progressDays.filter((day) => {
      if (!day.completedAt) return false;
      const completedDate = new Date(day.completedAt);
      return completedDate >= monday && completedDate <= sunday;
    }).length;

    return workoutsThisWeek;
  }

  async getWorkoutSessions(accountId: string) {
    try {
      // Get all user progress records for this account
      const userProgressList = await this.userProgressRepository.find({
        where: { accountId },
        relations: ['plan'],
      });

      if (!userProgressList.length) {
        throw new NotFoundException('User progress not found');
      }

      // Get all completed progress days for this user
      const progressDays = await this.userProgressDayRepository
        .createQueryBuilder('pd')
        .where('pd.userProgressId IN (:...userProgressIds)', {
          userProgressIds: userProgressList.map((p) => p.id),
        })
        .andWhere('pd.completed = true')
        .andWhere('pd.completed_at IS NOT NULL')
        .orderBy('pd.completed_at', 'DESC')
        .getMany();

      if (!progressDays.length) {
        return {
          status: true,
          message: 'Get workout sessions successfully',
          data: [],
        };
      }

      // Map progress days to sessions format
      const sessions = progressDays.map((progressDay) => {
        const userProgress = userProgressList.find(
          (up) => up.id === progressDay.userProgressId,
        );
        return {
          id: progressDay.id,
          date: progressDay.completedAt?.toISOString(),
          workoutId: userProgress?.planId,
          workoutName: userProgress?.plan?.name || 'Unknown',
          duration: progressDay.totalTime || 0, // in seconds
          calories: progressDay.totalCalories || 0,
        };
      });

      return {
        status: true,
        message: 'Get workout sessions successfully',
        data: sessions,
      };
    } catch (error) {
      this.logger.error(
        `Get workout sessions error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get workout sessions');
    }
  }

  async getSessionDetail(accountId: string, sessionId: string) {
    try {
      // Get the specific progress day
      const progressDay = await this.userProgressDayRepository.findOne({
        where: { id: sessionId },
      });

      if (!progressDay) {
        throw new NotFoundException('Session not found');
      }

      // Get user progress to verify ownership and get plan info
      const userProgress = await this.userProgressRepository.findOne({
        where: { id: progressDay.userProgressId, accountId },
        relations: ['plan'],
      });

      if (!userProgress) {
        throw new NotFoundException('Session not found for this user');
      }

      const sessionDetail = {
        id: progressDay.id,
        date: progressDay.completedAt?.toISOString(),
        workoutId: userProgress.planId,
        workoutName: userProgress.plan?.name || 'Unknown',
        duration: progressDay.totalTime || 0, // in seconds
        calories: progressDay.totalCalories || 0,
        dayNumber: progressDay.dayNumber,
        weekNumber: progressDay.weekNumber,
        completedAt: progressDay.completedAt?.toISOString(),
      };

      return {
        status: true,
        message: 'Get session detail successfully',
        data: sessionDetail,
      };
    } catch (error) {
      this.logger.error(
        `Get session detail error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get session detail');
    }
  }

  async getRecentWorkout(accountId: string) {
    try {
      // Get all user progress records for this account
      const userProgressList = await this.userProgressRepository.find({
        where: { accountId },
        relations: ['plan'],
      });

      if (!userProgressList.length) {
        throw new NotFoundException('User progress not found');
      }

      // Get the most recent completed progress day
      const progressDay = await this.userProgressDayRepository
        .createQueryBuilder('pd')
        .where('pd.userProgressId IN (:...userProgressIds)', {
          userProgressIds: userProgressList.map((p) => p.id),
        })
        .andWhere('pd.completed = true')
        .andWhere('pd.completed_at IS NOT NULL')
        .orderBy('pd.completed_at', 'DESC')
        .limit(1)
        .getOne();

      if (!progressDay) {
        throw new NotFoundException('No completed workouts found');
      }

      const userProgress = userProgressList.find(
        (up) => up.id === progressDay.userProgressId,
      );

      const recentWorkout = {
        id: progressDay.id,
        date: progressDay.completedAt?.toISOString(),
        workoutId: userProgress?.planId,
        workoutName: userProgress?.plan?.name || 'Unknown',
        duration: progressDay.totalTime || 0, // in seconds
        calories: progressDay.totalCalories || 0,
      };

      return {
        status: true,
        message: 'Get recent workout successfully',
        data: recentWorkout,
      };
    } catch (error) {
      this.logger.error(
        `Get recent workout error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get recent workout');
    }
  }

  async getTop5RecentWorkouts(accountId: string) {
    try {
      const userProgressList = await this.userProgressRepository.find({
        where: { accountId },
        relations: ['plan'],
      });

      if (!userProgressList.length) {
        throw new NotFoundException('User progress not found');
      }

      const progressDays = await this.userProgressDayRepository
        .createQueryBuilder('pd')
        .where('pd.userProgressId IN (:...userProgressIds)', {
          userProgressIds: userProgressList.map((p) => p.id),
        })
        .andWhere('pd.completed = true')
        .andWhere('pd.completed_at IS NOT NULL')
        .orderBy('pd.completed_at', 'DESC')
        .limit(5)
        .getMany();

      if (!progressDays.length) {
        throw new NotFoundException('No completed workouts found');
      }

      const recentWorkouts = progressDays.map((progressDay) => {
        const userProgress = userProgressList.find(
          (up) => up.id === progressDay.userProgressId,
        );
        return {
          id: progressDay.id,
          date: progressDay.completedAt?.toISOString(),
          workoutId: userProgress?.planId,
          workoutName: userProgress?.plan?.name || 'Unknown',
          duration: progressDay.totalTime || 0, // in seconds
          calories: progressDay.totalCalories || 0,
        };
      });

      return {
        status: true,
        message: 'Get top 5 recent workouts successfully',
        data: recentWorkouts,
      };
    } catch (error) {
      this.logger.error(
        `Get top 5 recent workouts error: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get top 5 recent workouts');
    }
  }
}
