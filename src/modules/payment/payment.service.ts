import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
const Razorpay = require('razorpay');
import * as crypto from 'crypto';
import { Payment, PaymentStatus } from './schemas/payment.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { LeadService } from '../lead/lead.service';
import { InvoiceGeneratorService } from './services/invoice-generator.service';
import { AttachmentService } from '../attachment/attachment.service';
@Injectable()
export class PaymentService {
  private readonly razorpay: any;
  private readonly razorPayWebhookSecret: string;
  private readonly razorPayKeyId: string;
  private readonly razorPayKeySecret: string;

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    private configService: ConfigService,
    private readonly leadService: LeadService,
    private readonly invoiceGenerator: InvoiceGeneratorService,
    private readonly attachmentService: AttachmentService,
  ) {
    this.razorPayKeyId = this.configService.get<string>('razorPayKeyId');
    this.razorPayKeySecret =
      this.configService.get<string>('razorPayKeySecret');
    this.razorPayWebhookSecret = this.configService.get<string>(
      'razorPayWebhookSecret',
    );

    this.razorpay = new Razorpay({
      key_id: this.razorPayKeyId,
      key_secret: this.razorPayKeySecret,
    });
  }

  async createOrder(createOrderDto: CreateOrderDto) {
    const options = {
      amount: createOrderDto.amount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    const order = await this.razorpay.orders.create(options);

    await this.paymentModel.create({
      orderId: order.id,
      amount: createOrderDto.amount,
      userId: createOrderDto.userId,
      planId: createOrderDto.planId,
      status: PaymentStatus.PENDING,
    });

    return order;
  }

  async handleWebhook(signature: string, webhookData: any) {
    this.verifyWebhookSignature(signature, webhookData);

    const event = webhookData.event;
    const payment = webhookData.payload.payment.entity;

    switch (event) {
      case 'payment.captured':
        await this.processSuccessfulPayment(payment);
        break;
      case 'payment.failed':
        await this.processFailedPayment(payment);
        break;
    }

    return { received: true };
  }

  private async processSuccessfulPayment(paymentData: any) {
    const payment = await this.paymentModel.findOneAndUpdate(
      { orderId: paymentData.order_id },
      {
        status: PaymentStatus.COMPLETED,
        paymentId: paymentData.id,
        metadata: paymentData,
      },
      { new: true },
    );
  }

  private async processFailedPayment(paymentData: any) {
    await this.paymentModel.findOneAndUpdate(
      { orderId: paymentData.order_id },
      {
        status: PaymentStatus.FAILED,
        metadata: paymentData,
      },
    );
  }

  private verifyWebhookSignature(signature: string, data: any) {
    const webhookSecret = this.configService.get('RAZORPAY_WEBHOOK_SECRET');

    const rawData = JSON.stringify(data);
    const isVerified = Razorpay.validateWebhookSignature(
      rawData,
      signature,
      webhookSecret,
    );
    if (!isVerified) {
      throw new UnauthorizedException('Invalid webhook signature');
    }
  }

  async getPaymentHistory(
    userId: string,
    filters: {
      status?: string;
      sort?: 'latest' | 'oldest';
      serviceId?: string;
    },
  ) {
    const query: any = { userId };

    if (filters.status) {
      query.status = filters.status;
    }

    // Validate serviceId if provided
    if (filters.serviceId && !Types.ObjectId.isValid(filters.serviceId)) {
      throw new BadRequestException('Invalid service ID format');
    }

    let paymentQuery = this.paymentModel.find(query).populate({
      path: 'planId',
      model: 'Plan',
      populate: {
        path: 'service',
        model: 'Service',
      },
    });

    if (filters.serviceId) {
      paymentQuery = paymentQuery.populate({
        path: 'planId',
        match: { service: new Types.ObjectId(filters.serviceId) },
      });
    }

    if (filters.sort) {
      const sortOrder = filters.sort === 'latest' ? -1 : 1;
      paymentQuery = paymentQuery.sort({ createdAt: sortOrder });
    }

    const payments = await paymentQuery.exec();
    return filters.serviceId
      ? payments.filter((payment) => payment.planId)
      : payments;
  }

  async verifyPayment(userId: string, verifyPaymentDto: VerifyPaymentDto) {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
        verifyPaymentDto;

      const sign = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSign = crypto
        .createHmac('sha256', this.configService.get('RAZORPAY_KEY_SECRET'))
        .update(sign.toString())
        .digest('hex');

      if (expectedSign !== razorpay_signature) {
        throw new UnauthorizedException('Invalid payment signature');
      }

      const paymentDetails =
        await this.razorpay.payments.fetch(razorpay_payment_id);

      const payment = await this.paymentModel
        .findOne({ orderId: razorpay_order_id })
        .populate({
          path: 'planId',
          populate: {
            path: 'service',
          },
        });
      // console.log('payment :>> ', JSON.stringify(payment, null, 2));
      payment.paymentId = razorpay_payment_id;
      payment.paymentMethod = paymentDetails.method;

      const invoicePdf = await this.invoiceGenerator.generateInvoice(payment);

      const invoiceFile = {
        buffer: invoicePdf,
        originalname: `APT_Global_Invoice_${payment._id}.pdf`,
        mimetype: 'application/pdf',
        size: invoicePdf.length,
      } as Express.Multer.File;

      const uploadedInvoice = await this.attachmentService.uploadFiles(
        [invoiceFile],
        'invoice',
        payment._id.toString(),
      );

      const updatedPayment = await this.paymentModel
        .findByIdAndUpdate(
          payment._id,
          {
            status: PaymentStatus.COMPLETED,
            paymentId: razorpay_payment_id,
            paymentMethod: paymentDetails.method,
            metadata: verifyPaymentDto,
            invoiceUrl: uploadedInvoice[0].fileUrl,
          },
          { new: true },
        )
        .populate('planId');

      if (updatedPayment) {
        await this.leadService.createLead(
          {
            planId: updatedPayment.planId._id.toString(),
            payment_id: updatedPayment._id.toString(),
          },
          userId,
        );
      }

      return { verified: true, payment: updatedPayment };
    } catch (error) {
      console.log('error :>> ', error);
      throw new BadRequestException(error.message);
    }
  }
}
