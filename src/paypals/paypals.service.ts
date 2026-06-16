import { HttpService } from '@nestjs/axios';
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from '@/entities/account.entity';
import { AiMonitoringSubscription, SubscriptionStatus } from '@/entities/ai-monitoring-subscription.entity';

@Injectable()
export class PaypalsService {
  private readonly baseUrl = process.env.PAYPAL_BASE_URL ?? 'https://api-m.sandbox.paypal.com';
  private readonly clientId = process.env.PAYPAL_CLIENT_ID ?? '';
  private readonly clientSecret = process.env.PAYPAL_SECRET ?? '';
  private readonly logger = new Logger(PaypalsService.name);

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(AiMonitoringSubscription)
    private readonly subscriptionRepo: Repository<AiMonitoringSubscription>,
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
  ) {}

  async getAccessToken() {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v1/oauth2/token`,
          'grant_type=client_credentials', 
          {
            auth: {
              username: this.clientId,
              password: this.clientSecret,
            },
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          },
        ),
      );

      return response.data.access_token;
    } catch (error) {
      this.logger.error('Failed to get PayPal access token', {
        error: error.response?.data || error.message,
      });
      throw new Error(`PayPal authentication failed`);
    }
  }

  async createAiMonitoringOrder(
  accountId: string,
  amount: number = 200,
  currency: string = 'USD',
) {
  if (!accountId) throw new BadRequestException('Account ID is required');

  const accessToken = await this.getAccessToken();

  const itemTotal = amount.toFixed(2);

  const orderData = {
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: currency,
          value: itemTotal,
          breakdown: {
            item_total: {
              currency_code: currency,
              value: itemTotal,
            },
          },
        },
        items: [
          {
            name: 'AI Monitoring Subscription',
            description: 'Truy cập tính năng AI Monitoring - FitVision',
            quantity: '1',
            unit_amount: {
              currency_code: currency,
              value: itemTotal,
            },
            category: 'DIGITAL_GOODS',
          },
        ],
      },
    ],
    application_context: {
      brand_name: 'FitVision',
      return_url: `${process.env.BASE_URL}/api/paypals/capture-order?accountId=${accountId}`,
      cancel_url: `${process.env.BASE_URL}/payment-cancelled`,
      shipping_preference: 'NO_SHIPPING',
      user_action: 'PAY_NOW',
    },
  };

  const response = await firstValueFrom(
    this.httpService.post(
      `${this.baseUrl}/v2/checkout/orders`,
      orderData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
      },
    ),
  );

  const approveLink = response.data.links.find((link: any) => link.rel === 'approve');

  // Lưu bản ghi subscription pending
  await this.subscriptionRepo.save({
    accountId,
    amount: parseFloat(itemTotal),
    currency,
    paypalOrderId: response.data.id,
    status: SubscriptionStatus.PENDING,
  });

  return approveLink;
}

  async capturePayment(orderId: string, accountId: string) {
    const accessToken = await this.getAccessToken();

    const response = await firstValueFrom(
      this.httpService.post(
        `${this.baseUrl}/v2/checkout/orders/${orderId}/capture`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } },
      ),
    );

    const capture = response.data;

    // Cập nhật subscription
    await this.subscriptionRepo.update(
      { paypalOrderId: orderId },
      {
        status: SubscriptionStatus.ACTIVE,
        paypalCaptureId: capture.id,
        startDate: new Date(),
        endDate: null,
        isActive: true,
      },
    );

    // Optional: update account nếu cần
    await this.accountRepo.update(accountId, { /* aiMonitoring: true nếu vẫn giữ */ });

    return capture;
  }
}