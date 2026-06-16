import {
  Body,
  Controller,
  Get,
  Put,
  Req,
  UseGuards,
  Query,
  Param,
} from '@nestjs/common';
import { UserProgressService } from './user-progress.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Controller('user-progress')
export class UserProgressController {
  constructor(private readonly userProgressService: UserProgressService) {}

  @Get('/my-program')
  @UseGuards(JwtAuthGuard)
  async getUserProgress(@Req() request: Request) {
    return await this.userProgressService.userProgress(request['user'].id);
  }

  @Get('/weekly-stats')
  @UseGuards(JwtAuthGuard)
  async getWeeklyStats(@Query('week') week: string, @Req() request: Request) {
    return await this.userProgressService.getWeeklyStats(
      request['user'].id,
      week,
    );
  }

  @Get('/monthly-stats')
  @UseGuards(JwtAuthGuard)
  async getLast4WeeksStats(@Req() request: Request) {
    return await this.userProgressService.getLast4WeeksStats(
      request['user'].id,
    );
  }

  @Put('/complete-day')
  @UseGuards(JwtAuthGuard)
  async completeDay(@Body() data: any, @Req() request: Request) {
    return await this.userProgressService.completeDay(data, request['user'].id);
  }

  @Get('/summary')
  @UseGuards(JwtAuthGuard)
  async getProgressSummary(@Req() request: Request) {
    return await this.userProgressService.getProgressSummary(
      request['user'].id,
    );
  }

  @Get('/recent-sessions')
  @UseGuards(JwtAuthGuard)
  async getRecentSessions(@Req() request: Request) {
    return await this.userProgressService.getRecentWorkout(request['user'].id);
  }

  @Get('/top-5-recent')
  @UseGuards(JwtAuthGuard)
  async getTop5RecentWorkouts(@Req() request: Request) {
    return await this.userProgressService.getTop5RecentWorkouts(
      request['user'].id,
    );
  }
}
