import { Test, TestingModule } from '@nestjs/testing';
import { PaypalsController } from './paypals.controller';
import { PaypalsService } from './paypals.service';

describe('PaypalsController', () => {
  let controller: PaypalsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaypalsController],
      providers: [PaypalsService],
    }).compile();

    controller = module.get<PaypalsController>(PaypalsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
