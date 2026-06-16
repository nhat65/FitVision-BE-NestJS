import { Controller, Get, Param, Query } from '@nestjs/common';
import { PlanExerciseService } from './plan-exercise.service';

@Controller('plan-exercise')
export class PlanExerciseController {
  constructor(private readonly planExerciseService: PlanExerciseService) {}
  
  @Get('/:id')
  async getExercises(
    @Param('id') id: string,
    @Query('dayOfWeek') dayOfWeek: string
  ) { 
    return await this.planExerciseService.getExerciseOfPlan(id, dayOfWeek);
  }
}
