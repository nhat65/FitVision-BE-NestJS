import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { WorkoutPlanService } from './workout-plan.service';
import { WorkoutPlanDto } from './dto/workout-plan.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Controller('workout-plan')
export class WorkoutPlanController {
  constructor(private readonly workoutPlanService: WorkoutPlanService) {}

  @Post('/test')
  async test(@Body() data: string){
    console.log("duwx lieu" + data)
    return 
  }

  @Post('/')
  @UseGuards(JwtAuthGuard)
  async create(@Body() data: WorkoutPlanDto, @Req() request: Request) {
    return await this.workoutPlanService.create(data, request['user'].id);
  }

  @Get('/')
  async getAll() {
    return await this.workoutPlanService.getAll();
  }

  @Get('/pricing')
  async getAllPricing() {
    return await this.workoutPlanService.getAllPricing();
  }

  @Put('/:id/pricing')
  async updatePricing(@Param('id') id: string, @Body() data: any) {
    return await this.workoutPlanService.updatePricing(id, data);
  }

  @Get('/:id')
  async getStaffProfile(@Param('id') id: string) {
    return await this.workoutPlanService.getDetail(id);
  }

  @Put('/')
  @UseGuards(JwtAuthGuard)
  async update(@Body() data: any, @Req() request: Request) {
        console.log(data)
    return await this.workoutPlanService.update(data, request['user'].id);
  }
}
