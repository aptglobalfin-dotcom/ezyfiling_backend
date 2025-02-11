import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Razorpay = require('razorpay');
import * as crypto from 'crypto';
import { Payment, PaymentStatus } from './schemas/payment.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { LeadService } from '../lead/lead.service';
import { InvoiceGeneratorService } from './services/invoice-generator.service';
import { AttachmentService } from '../attachment/attachment.service';
import { CouponService } from '../service/services/coupon.service';
import { PlanName } from '../service/enums';
import { QuestionAnswerDto } from '../lead/dto/create-lead.dto';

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
    private readonly couponService: CouponService,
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
      discountAmount: createOrderDto.discountAmount,
      coupon: createOrderDto.couponId
        ? new Types.ObjectId(createOrderDto.couponId)
        : null,
      planMetadata: createOrderDto?.planMetadata || {},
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
    await this.paymentModel.findOneAndUpdate(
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
    const isVerified = Razorpay.validateWebahookSignature(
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
        populate: {
          path: 'service',
          model: 'Service',
        },
      });
    }

    if (filters.sort) {
      const sortOrder = filters.sort === 'latest' ? -1 : 1;
      paymentQuery = paymentQuery.sort({ createdAt: sortOrder });
    } else {
      paymentQuery.sort({ createdAt: -1 });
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
      const couponId = payment?.coupon;
      const planMetadata: QuestionAnswerDto[] =
        payment?.planMetadata as QuestionAnswerDto[];

      // console.log('planMetadata :>> ', planMetadata);

      // Update payment status immediately
      const updatedPayment: any = await this.paymentModel
        .findByIdAndUpdate(
          payment._id,
          {
            status: PaymentStatus.COMPLETED,
            paymentId: razorpay_payment_id,
            paymentMethod: paymentDetails.method || 'razorpay',
            metadata: verifyPaymentDto,
            coupon: couponId,
          },
          { new: true },
        )
        .populate({
          path: 'planId',
          model: 'Plan',
        });

      if (updatedPayment) {
        // Create leads for each month in the date range
        if (
          (planMetadata &&
            updatedPayment.planId.name === PlanName.GST_RETURN_NORMAL) ||
          updatedPayment.planId.name === PlanName.GST_NIL_RETURN
        ) {
          const lastMonth = new Date(
            planMetadata.find((m) => m.key === 'lastMonth')?.value,
          );
          const tillMonth = new Date(
            planMetadata.find((m) => m.key === 'tillMonth')?.value,
          );

          // Calculate months between dates
          const monthsDiff =
            (tillMonth.getFullYear() - lastMonth.getFullYear()) * 12 +
            (tillMonth.getMonth() - lastMonth.getMonth());

          // console.log('monthsDiff :>> ', monthsDiff);

          // Create leads for each month
          for (let i = 1; i <= monthsDiff; i++) {
            const startDate = new Date(lastMonth);
            startDate.setMonth(lastMonth.getMonth() + i);
            startDate.setDate(1); // Set to first day of month

            await this.leadService.createLead(
              {
                planId: updatedPayment.planId._id.toString(),
                payment_id: updatedPayment._id.toString(),
                couponId: couponId,
                startDate: startDate.toISOString(),
                questionAnswers: planMetadata.map((metadata) => ({
                  key: metadata.key,
                  value: metadata.value,
                })),
              },
              userId,
            );
          }
        } else {
          // Create single lead for other plan types
          await this.leadService.createLead(
            {
              planId: updatedPayment.planId._id.toString(),
              payment_id: updatedPayment._id.toString(),
              couponId: couponId,
            },
            userId,
          );
        }

        // Mark the coupon as used
        if (couponId) {
          await this.couponService.markCouponAsUsed(couponId);
        }

        // Handle invoice generation in background with retry logic
        const maxRetries = 3;
        let attempt = 0;

        const generateInvoice = async () => {
          try {
            const invoicePdf =
              await this.invoiceGenerator.generateInvoice(updatedPayment);
            const invoiceFile = {
              buffer: invoicePdf,
              originalname: `APT_Global_Invoice_${updatedPayment._id}.pdf`,
              mimetype: 'application/pdf',
              size: invoicePdf.length,
            } as Express.Multer.File;

            const uploadedInvoice = await this.attachmentService.uploadFiles(
              [invoiceFile],
              'invoice',
              updatedPayment._id.toString(),
            );

            await this.paymentModel.findByIdAndUpdate(updatedPayment._id, {
              invoiceUrl: uploadedInvoice[0].fileUrl,
            });
          } catch (error) {
            console.error(
              `Error generating invoice (attempt ${attempt + 1}):`,
              error,
            );
            if (attempt < maxRetries) {
              attempt++;
              setTimeout(generateInvoice, 5 * 60 * 1000); // Retry after 5 minutes
            } else {
              console.error('Max retries reached for invoice generation.');
              // Optionally, log this error to a monitoring service
            }
          }
        };

        setImmediate(generateInvoice);
      }

      return { verified: true, payment: updatedPayment };
    } catch (error) {
      console.log('error :>> ', error);
      throw new BadRequestException(error.message);
    }
  }
}
