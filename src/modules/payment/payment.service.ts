import { Injectable, Logger, NotFoundException,UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment } from './schemas/payment.schema';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { RazorpayService } from '../../services/payment/razorpay.service';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';


import { PaymentStatus } from './enums';
import { ConfigService } from '@nestjs/config';
import { PaymentCallbackQueryDto } from './dto/payment-callback.dto';
import { LeadService } from '../lead/lead.service';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private readonly appUrl: string;
  private readonly razorPayWebhookSecret: string;
  private readonly redirectUrl: string;

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    private readonly razorpayService: RazorpayService,
    private readonly configService: ConfigService,
    private readonly leadService: LeadService,
  ) {
    this.appUrl = this.configService.get<string>('appUrl');
    this.razorPayWebhookSecret=this.configService.get<string>('razorPayWebhookSecret')
    this.redirectUrl = this.configService.get<string>('redirectUrl');
  }

  async createPayment(userId: string, createPaymentDto: CreatePaymentDto) {
    const session = await this.paymentModel.startSession();
    session.startTransaction();

    try {
      // Create payment record first
      const payment = await this.paymentModel.create({
        userId: new Types.ObjectId(userId),
        planId: new Types.ObjectId(createPaymentDto.planId),
        orderId: uuidv4(),
        amount: createPaymentDto.amount,
        currency: createPaymentDto.currency,
        status: PaymentStatus.PENDING,
        metadata: createPaymentDto.metadata,
      });

      // Generate payment link
      const paymentLink = await this.razorpayService.createPaymentLink({
        amount: createPaymentDto.amount,
        currency: createPaymentDto.currency,
        reference_id: payment._id.toString(),
        description: `Payment for Plan ${createPaymentDto.planId}`,
        callback_url: this.appUrl + '/api/v1/payments/callback',
        callback_method: 'get',
      });

      // Update payment with link details
      payment.paymentLinkId = paymentLink.id;
      payment.paymentUrl = paymentLink.short_url;
      await payment.save();

      await session.commitTransaction();

      return {
        paymentUrl: paymentLink.short_url,
        paymentId: payment._id,
      };
    } catch (error) {
      await session.abortTransaction();
      this.logger.error('Payment creation failed:', error);
      throw error;
    } finally {
      session.endSession();
    }
  }

  async handlePaymentCallback(query: PaymentCallbackQueryDto) {
    // Verify signature
    const text = `${query.razorpay_payment_link_id}|${query.razorpay_payment_link_reference_id}|${query.razorpay_payment_link_status}|${query.razorpay_payment_id}`;
    
    const generatedSignature = crypto
        .createHmac('sha256', this.razorPayWebhookSecret)
        .update(text)
        .digest('hex');

    if (generatedSignature !== query.razorpay_signature) {
        throw new UnauthorizedException('Invalid payment signature');
    }




    const payment = await this.paymentModel.findById(
      query.razorpay_payment_link_reference_id,
    );
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Verify payment status
    const paymentLink = await this.razorpayService.fetchPaymentLink(
      payment.paymentLinkId,
    );

    if (paymentLink.status === 'paid') {
      payment.status = PaymentStatus.COMPLETED;
      payment.paymentId = paymentLink.payments[0].payment_id;
      // Create lead after successful payment
      await this.leadService.createLead(
        {
          planId: payment.planId.toString(),
        },
        payment.userId.toString(),
      );
    } else {
      payment.status = PaymentStatus.FAILED;
    }

    await payment.save();
    // Redirect to dashboard with status
    const redirectUrl = new URL(this.redirectUrl);
    redirectUrl.searchParams.append('status', payment.status);
    redirectUrl.searchParams.append('paymentId', payment._id.toString());
    
    return {
        payment,
        redirectUrl: redirectUrl.toString()
    };
    

  }
}
