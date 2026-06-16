import { Test, TestingModule } from '@nestjs/testing';
import { PlanExerciseController } from './plan-exercise.controller';
import { PlanExerciseService } from './plan-exercise.service';

describe('PlanExerciseController', () => {
  let controller: PlanExerciseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlanExerciseController],
      providers: [PlanExerciseService],
    }).compile();

    controller = module.get<PlanExerciseController>(PlanExerciseController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
