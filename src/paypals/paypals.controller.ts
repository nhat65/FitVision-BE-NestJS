import { BadRequestException, Body, Controller, Get, Post, Query, UseGuards, Req } from '@nestjs/common';
import { PaypalsService } from './paypals.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@Controller('paypals')
export class PaypalsController {
  constructor(private readonly paypalsService: PaypalsService) {}

  @Post('create-order')
  @UseGuards(JwtAuthGuard)
  async createOrder(
    @Body() body: { amount?: number; currency?: string },
    @Req() request: Request
  ) {
    return await this.paypalsService.createAiMonitoringOrder(
      request['user'].id,
      body.amount,
      body.currency,
    );
  }

  @Get('capture-order')
  async completeOrder(
    @Query('token') orderId: string,
    @Query('accountId') accountId: string,
  ) {
    if (!accountId) throw new BadRequestException('Missing accountId');
    return await this.paypalsService.capturePayment(orderId, accountId);
  }
}