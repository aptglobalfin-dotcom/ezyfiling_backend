import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Razorpay = require('razorpay');

@Injectable()
export class RazorpayService {
  private readonly razorpay: any;
  private readonly logger = new Logger(RazorpayService.name);

  constructor(private readonly configService: ConfigService) {
    this.razorpay = new Razorpay({
      key_id: this.configService.get('razorPayKeyId'),
      key_secret: this.configService.get('razorPayKeySecret'),
    });
  }

  async createPaymentLink(data: {
    amount: number;
    currency: string;
    reference_id: string;
    description: string;
    callback_url: string;
    callback_method: string;
  }) {
    try {
      return await this.razorpay.paymentLink.create({
        amount: data.amount * 100,
        currency: data.currency,
        accept_partial: false,
        reference_id: data.reference_id,
        description: data.description,
        callback_url: data.callback_url,
        callback_method: data.callback_method,
      });
    } catch (error) {
      this.logger.error('Payment link creation failed:', error);
      throw new Error('Failed to create payment link');
    }
  }

  async fetchPaymentLink(paymentLinkId: string) {
    try {
      return await this.razorpay.paymentLink.fetch(paymentLinkId);
    } catch (error) {
      this.logger.error('Fetch payment link failed:', error);
      throw new Error('Failed to fetch payment link');
    }
  }
}
