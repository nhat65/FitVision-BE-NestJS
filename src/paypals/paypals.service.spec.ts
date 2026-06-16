import { Test, TestingModule } from '@nestjs/testing';
import { PaypalsService } from './paypals.service';

describe('PaypalsService', () => {
  let service: PaypalsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaypalsService],
    }).compile();

    service = module.get<PaypalsService>(PaypalsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
