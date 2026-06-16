import { Test, TestingModule } from '@nestjs/testing';
import { PlanExerciseService } from './plan-exercise.service';

describe('PlanExerciseService', () => {
  let service: PlanExerciseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlanExerciseService],
    }).compile();

    service = module.get<PlanExerciseService>(PlanExerciseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
