import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
  forwardRef,
  Inject,
  InternalServerErrorException,
  Logger,
  HttpException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, PipelineStage, ClientSession } from 'mongoose';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Razorpay = require('razorpay');
import * as crypto from 'crypto';
import { Payment } from './schemas/payment.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { LeadService } from '../lead/lead.service';
import { InvoiceGeneratorService } from './services/invoice-generator.service';
import { AttachmentService } from '../attachment/attachment.service';
import { CouponService } from '../service/services/coupon.service';
import { PlanName } from '../service/enums';
import { QuestionAnswerDto } from '../lead/dto/create-lead.dto';
import { PaymentAssignment } from './schemas/payment-assignment.schema';
import {
  LeadTimelineAction,
  LeadType,
  WipLeadStatus,
  NewLeadStatus,
  UserType,
} from '../lead/enums';
import { GeneratePaymentDto } from './dto/generate-payment.dto';
import { PaymentSort, PaymentStatus } from './enums';
import { ILeadResponseWrapper } from '../../common/interfaces/lead-response.interface';
import { getSuccessResponse } from 'src/utils/response/success.response';
import { HttpResponseMessage } from 'src/common/enums/http-response-message';
import { IPaymentTimelineMetadata } from './interfaces/payment-timeline-metadata.interface';
import { OrganizationUserService } from '../organization/services/org-user.service';
import { RevenueAnalyticsDto } from './dto/revenue-analytics.dto';
import { TimeAggregation } from './enums';
import { IRazorpayWebhookData } from './interfaces/razorpay-webhook.interface';
import { MailService } from '../../services/mail/mail.service';
import { UserService } from '../user/services/user.service';
import { formatPlanName,CONSTANTS} from '../../utils/format/format.plan.name';
import { RedisService } from '../../services/redis/redis.service';
import { GetPaymentHistoryDto } from './dto/get-payment-history.dto';
import { TaxService } from './services/tax.service';
import { UpdateTaxDetailsDto } from './dto/update-tax-details.dto';
import { IPayment } from './interfaces/payment.interface';
import { GetGSTPaymentsDto } from './dto/get-gst-payments.dto';
import moment from 'moment-timezone';
import ct from 'countries-and-timezones';
import { Lead } from '../lead/schemas/lead.schema';
import { User } from '../user/schemas/user.schema';
import { GetClientInformationDto } from './dto/get-client-information.dto';
import { UpdateTaxDetailDto } from './dto/update-tax-detail.dto';

@Injectable()
export class PaymentService {
  private readonly logger: Logger = new Logger(PaymentService.name);
  private readonly razorpay: any;
  private readonly razorPayWebhookSecret: string;
  private readonly razorPayKeyId: string;
  private readonly razorPayKeySecret: string;

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    @InjectModel(Lead.name) private leadModel: Model<Lead>,
    @InjectModel(PaymentAssignment.name)
    private paymentAssignmentModel: Model<PaymentAssignment>,
    @InjectModel(User.name) private userModel: Model<User>,
    private configService: ConfigService,
    @Inject(forwardRef(() => LeadService))
    private readonly leadService: LeadService,
    private readonly invoiceGenerator: InvoiceGeneratorService,
    private readonly attachmentService: AttachmentService,
    private readonly couponService: CouponService,
    @Inject(forwardRef(() => OrganizationUserService))
    private readonly orgUserService: OrganizationUserService,
    private readonly mailService: MailService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly redisService: RedisService,
    private readonly taxService: TaxService,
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
    try {
      const {
        amount,
        planId,
        userId,
        currency,
        couponId,
        discountAmount,
        taxBreakdown,
        totalTaxAmount,
        taxDetails,
        planMetadata,
        amountShare,
        finalPrice,
      } = createOrderDto;
      const orderAmount = finalPrice * 100;
      let IGST = 0;
      let CGST = 0;
      let SGST = 0;

      const response = await this.userService.findById(userId);
      const user = response.data.user;

      // Prefer taxNumber if present
      const taxNumber = taxDetails?.taxNumber;
      if (taxNumber && taxNumber.startsWith("27")) {
        // Maharashtra via GSTIN
        CGST = totalTaxAmount / 2;
        SGST = totalTaxAmount / 2;
      } else if (taxNumber) {
        // Other state via GSTIN
        IGST = totalTaxAmount;
      } else if (user.state) {
        const state = user.state.toLowerCase();
        if (state === "maharashtra") {
          CGST = totalTaxAmount / 2;
          SGST = totalTaxAmount / 2;
        } else {
          IGST = totalTaxAmount;
        }
       
      }
      else{
        IGST = totalTaxAmount;
      }


      // Create Razorpay order
      const order = await this.razorpay.orders.create({
        amount: parseFloat(orderAmount.toFixed(2)), // Convert to smallest currency unit
        currency: currency || 'INR',
      });

      // Create payment record
      await this.paymentModel.create({
        orderId: order.id,
        amount,
        amountShare,
        currency: currency || 'INR',
        planId,
        userId,
        coupon: couponId,
        discountAmount: discountAmount || 0,
        taxBreakdown,
        totalTaxAmount,
        IGST,
        SGST,
        CGST,
        taxDetails,
        planMetadata,
        status: PaymentStatus.PENDING,
        finalPrice,
      });

      return {
        id: order.id,
        amount,
        currency: currency || 'INR',
        discountAmount: discountAmount || 0,
        taxBreakdown,
        totalTaxAmount,
        IGST,
        SGST,
        CGST,
      };
    } catch (error) {
      this.logger.error('Error creating order:', error);
      throw new InternalServerErrorException('Failed to create order');
    }
  }

  async handleWebhook(signature: string, webhookData: IRazorpayWebhookData) {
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

  private async processSuccessfulPayment(
    paymentData: IRazorpayWebhookData['payload']['payment']['entity'],
  ) {
    try {
      const payment = await this.paymentModel
        .findOne({ orderId: paymentData.order_id })
        .populate({
          path: 'planId',
          model: 'Plan',
          populate: {
            path: 'service',
            model: 'Service',
            populate: {
              path: 'countries',
              model: 'Country',
              select: 'code',
            },
          },
        });
      const userId = payment?.userId.toString();

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      if (payment.status === PaymentStatus.COMPLETED) {
        return getSuccessResponse({ verified: true }, HttpResponseMessage.OK);
      }

        // Calculate tax distribution based on user's state or GST number
      let IGST = 0;
      let CGST = 0;
      let SGST = 0;
      const totalTaxAmount = payment.totalTaxAmount || 0;

      // Get user details to determine state
      const response = await this.userService.findById(userId);
      const user = response?.data?.user;

      // Prefer taxNumber if present
      const taxNumber = payment.taxDetails?.taxNumber;
      if (taxNumber && taxNumber.startsWith("27")) {
        // Maharashtra via GSTIN
        CGST = totalTaxAmount / 2;
        SGST = totalTaxAmount / 2;
      } else if (taxNumber) {
        // Other state via GSTIN
        IGST = totalTaxAmount;
      } else if (user?.state) {
        const state = user.state.toLowerCase();
        if (state === "maharashtra") {
          CGST = totalTaxAmount / 2;
          SGST = totalTaxAmount / 2;
        } else {
          IGST = totalTaxAmount;
        }
      }
      else {
        IGST = totalTaxAmount;
      }
      

      // Update payment with tax distribution
      payment.IGST = IGST;
      payment.CGST = CGST;
      payment.SGST = SGST;

      payment.invoiceNo = await this.generateInvoiceNumber(payment as any);
      payment.invoiceDate = new Date().toISOString();
      payment.save();
      // for generating payment flow
      if (payment.lead != null) {
        this.updatePaymentStatus({
          razorpay_order_id: paymentData.order_id,
          razorpay_payment_id: paymentData.id,
          razorpay_signature: '',
        });
      } else {
        await this.updatePaymentAndCreateLeads(payment, paymentData, userId);
      }
      return {
        verified: true,
        payment,
      };
    } catch (error) {
      console.log('error :>> ', error);
      throw new BadRequestException(error.message);
    }
  }

  private async updatePaymentAndCreateLeads(
    payment: any,
    paymentData: IRazorpayWebhookData['payload']['payment']['entity'],
    userId: string,
  ) {
    const couponId = payment?.coupon;
    const planMetadata: QuestionAnswerDto[] =
      payment?.planMetadata as QuestionAnswerDto[];

    const paymentDetails = await this.razorpay.payments.fetch(paymentData.id);

    // Update payment status immediately
    const updatedPayment: any = await this.paymentModel
      .findByIdAndUpdate(
        payment._id,
        {
          status: PaymentStatus.COMPLETED,
          paymentId: paymentData.id,
          metadata: paymentData,
          paymentMethod: paymentDetails.method || 'Razorpay',
          coupon: couponId,
        },
        { new: true },
      )
      .populate({
        path: 'planId',
        model: 'Plan',
      })
      .populate({
        path: 'coupon',
        model: 'Coupon',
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

        // Convert to UTC dates
        const lastMonthUTC = new Date(
          Date.UTC(
            lastMonth.getUTCFullYear(),
            lastMonth.getUTCMonth(),
            lastMonth.getUTCDate(),
          ),
        );
        const tillMonthUTC = new Date(
          Date.UTC(
            tillMonth.getUTCFullYear(),
            tillMonth.getUTCMonth(),
            tillMonth.getUTCDate(),
          ),
        );

        // Calculate months between dates
        const monthsDiff =
          (tillMonthUTC.getUTCFullYear() - lastMonthUTC.getUTCFullYear()) * 12 +
          (tillMonthUTC.getUTCMonth() - lastMonthUTC.getUTCMonth());

        // Create leads for each month
        for (let i = 1; i <= monthsDiff; i++) {
          const startDate = new Date(
            Date.UTC(
              lastMonthUTC.getUTCFullYear(),
              lastMonthUTC.getUTCMonth() + 1 + i,
              2, // First day of month
            ),
          );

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
        await this.couponService.markCouponAsUsed(
          couponId,
          updatedPayment.userId,
        );
      }

      const requiredDocuments = updatedPayment?.planId?.requiredDocuments?.map(
        (document: any) => document?.name,
      );
      // Send confirmation email
      const user = await this.userService.findById(userId);
      if (user) {
        this.mailService.sendServicePurchaseConfirmation(
          user?.data?.user?.email,
          user?.data?.user?.fullName,
          {
            serviceName: CONSTANTS[updatedPayment.planId.name],
            orderId: updatedPayment.orderId,
            amount: updatedPayment.finalPrice || updatedPayment.amount,
            dashboardLink: `${this.configService.get('APP_URL')}/dashboard`,
            requiredDocuments,
          },
        );
      }

      // Handle invoice generation in background with retry logic
      setImmediate(() => this.generateAndUploadInvoice(updatedPayment));
    }

    return { verified: true, payment: updatedPayment };
  }

  private async processFailedPayment(
    paymentData: IRazorpayWebhookData['payload']['payment']['entity'],
  ) {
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

  async getPaymentHistory(userId: string, filters: GetPaymentHistoryDto) {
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
      const sortOrder = filters.sort === PaymentSort.LATEST ? -1 : 1;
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
          select: 'name description service sacCode descriptionOfCode',
          populate: {
            path: 'service',
            model: 'Service',
            populate: {
              path: 'countries',
              model: 'Country',
              select: 'code name identifier',
            },
          },
        })
        .populate({
          path: 'coupon',
          model: 'Coupon',
          select: 'code value type expiryDate',
        });
      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      if (payment.status === PaymentStatus.COMPLETED) {
        return getSuccessResponse(
          { verified: true, payment },
          HttpResponseMessage.OK,
        );
      }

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
          populate: {
            path: 'service',
            model: 'Service',
            populate: {
              path: 'countries',
              model: 'Country',
              select: 'code name identifier',
            },
          },
        })
        .populate({
          path: 'coupon',
          model: 'Coupon',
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

          // Convert to UTC dates
          const lastMonthUTC = new Date(
            Date.UTC(
              lastMonth.getUTCFullYear(),
              lastMonth.getUTCMonth(),
              lastMonth.getUTCDate(),
            ),
          );
          const tillMonthUTC = new Date(
            Date.UTC(
              tillMonth.getUTCFullYear(),
              tillMonth.getUTCMonth(),
              tillMonth.getUTCDate(),
            ),
          );

          // Calculate months between dates
          const monthsDiff =
            (tillMonthUTC.getUTCFullYear() - lastMonthUTC.getUTCFullYear()) *
              12 +
            (tillMonthUTC.getUTCMonth() - lastMonthUTC.getUTCMonth());

          // Create leads for each month
          for (let i = 1; i <= monthsDiff; i++) {
            const startDate = new Date(
              Date.UTC(
                lastMonthUTC.getUTCFullYear(),
                lastMonthUTC.getUTCMonth() + 1 + i,
                2, // First day of month
              ),
            );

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
          await this.couponService.markCouponAsUsed(
            couponId,
            updatedPayment.userId,
          );
        }
        updatedPayment.invoiceNo = await this.generateInvoiceNumber(
          updatedPayment as any,
        );
        const countryCode =
          updatedPayment.planId.service?.countries?.[0]?.code || 'XX';
        const countryOffset = this.getUTCOffsetFromCountryCode(countryCode);
        // Get the current UTC time
        const now = new Date();

        // Convert offset from **minutes to milliseconds**
        const offsetMilliseconds = (countryOffset?.offset || 0) * 60 * 1000;

        // Add the offset to get the local time
        const localInvoiceDate = new Date(now.getTime() + offsetMilliseconds);

        // Store the adjusted time in `invoiceDate`
        updatedPayment.invoiceDate = localInvoiceDate.toISOString();

        // Handle invoice generation in background with retry logic

        setImmediate(() => this.generateAndUploadInvoice(updatedPayment));
      }

      return { verified: true, payment: updatedPayment };
    } catch (error) {
      console.log('error :>> ', error);
      throw new BadRequestException(error.message);
    }
  }
  getUTCOffsetFromCountryCode(countryCode: string) {
    const country = ct.getCountry(countryCode.toUpperCase());
    if (!country || !country.timezones.length) {
      return { error: `Invalid country code: ${countryCode}` };
    }

    // Get the first timezone (or handle multiple)
    const firstTimeZone = country.timezones[0];
    return {
      timezone: firstTimeZone,
      offset: moment.tz(firstTimeZone).utcOffset(), // Offset in minutes
    };
  }

  private async generateAndUploadInvoice(
    payment: IPayment,
    maxRetries = 3,

    attempt = 0,
  ): Promise<void> {
    try {
      const user = await this.userService.findById(payment.userId.toString());

      const customerDetails = {
        name: user.data.user.fullName,
        phone: user.data.user.phone || '',
        email: user.data.user.email,
        address:user.data.user.address || '',
        state:user.data.user.state || '',
        country:user.data.user.country || '',
      };
      const invoicePdf = await this.invoiceGenerator.generateInvoice({
        payment,
        serviceDetails: payment.planId,
        customerDetails,
      });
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

      await this.paymentModel.findByIdAndUpdate(payment._id, {
        invoiceUrl: uploadedInvoice[0].fileUrl,
      });
    } catch (error) {
      console.error(
        `Error generating invoice (attempt ${attempt + 1}):`,
        error,
      );
      if (attempt < maxRetries) {
        attempt++;
        setTimeout(
          () => this.generateAndUploadInvoice(payment, maxRetries, attempt),
          5 * 60 * 1000,
        );
      } else {
        console.error('Max retries reached for invoice generation.');
        // Optionally, log this error to a monitoring service
      }
    }
  }

  async generatePayment(
    userId: string,
    generatePaymentDto: GeneratePaymentDto,
  ) {
    const lead: ILeadResponseWrapper = await this.leadService.getLeadById(
      generatePaymentDto.leadId,
    );
    if (!lead) {
      throw new NotFoundException('Lead not found');
    }
    let IGST = 0;
    let CGST = 0;
    let SGST = 0;

    const response = await this.userService.findById(userId);
    const user = response.data.user;

    // Prefer taxNumber if present
    const taxNumber = generatePaymentDto.taxDetails?.taxNumber;
    if (taxNumber && taxNumber.startsWith("27")) {
      // Maharashtra via GSTIN
      CGST = generatePaymentDto.amount * 0.09;
      SGST = generatePaymentDto.amount * 0.09;
    } else if (taxNumber) {
      // Other state via GSTIN
      IGST = generatePaymentDto.amount * 0.18;
    } else if (user.state) {
      const state = user.state.toLowerCase();
      if (state === "maharashtra") {
        CGST = generatePaymentDto.amount * 0.09;
        SGST = generatePaymentDto.amount * 0.09;
      } else {
        IGST = generatePaymentDto.amount * 0.18;
      }
    }
    else{
      IGST =generatePaymentDto.amount * 0.18;
    }
 
    const session = await this.paymentModel.startSession();
    session.startTransaction();

    try {
      // Get the country from the lead's plan
      const country = lead.data.plan.service.countries[0];

      // Validate tax details if provided
      if (generatePaymentDto.taxDetails?.taxNumber) {
        const isValid = await this.taxService.validateTaxDetails(
          generatePaymentDto.taxDetails.taxNumber,
          country.identifier,
        );
        if (!isValid) {
          throw new BadRequestException('Invalid tax number format');
        }
      }


      // Calculate taxes using TaxService
      const priceBreakdown = await this.taxService.calculateTaxes(
        generatePaymentDto.amount,
        country.identifier,
        'INR',
      );

      // Create Razorpay order with the final amount (including taxes)
      const orderPrice = parseInt((priceBreakdown.finalPrice * 100).toFixed(2));
      const options = {
        amount: orderPrice, // Convert to smallest currency unit
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      };

      const order = await this.razorpay.orders.create(options);

      // Create payment record with tax information
      const payment = await this.paymentModel.create(
        [
          {
            orderId: order.id,
            amount: priceBreakdown.originalPrice,
            amountShare: generatePaymentDto.amount,
            status: PaymentStatus.PENDING,
            planId: lead.data.plan._id.toString(),
            userId: lead.data.createdBy._id.toString(),
            lead: new Types.ObjectId(generatePaymentDto.leadId),
            taxBreakdown: priceBreakdown.taxBreakdown,
            totalTaxAmount: priceBreakdown.totalTaxAmount,
            taxDetails: generatePaymentDto.taxDetails, // Include tax details
            finalPrice: priceBreakdown.finalPrice,
            IGST,
            CGST,
            SGST,
          },
        ],
        { session },
      );

      // Create payment assignment record
      const paymentAssignment = await this.paymentAssignmentModel.create(
        [
          {
            paymentId: payment[0]._id,
            assigneeId: generatePaymentDto.assigneeId
              ? new Types.ObjectId(generatePaymentDto.assigneeId)
              : null,
            amount: generatePaymentDto.amount, // This is the base amount before tax
            hourlyRate: generatePaymentDto.hourlyRate,
            percentageShare: generatePaymentDto.percentageShare,
            comment: generatePaymentDto.comment,
            lead: new Types.ObjectId(generatePaymentDto.leadId),
          },
        ],
        { session },
      );

      // Fetch assignee data if assigneeId is present
      let assigneeData = null;
      if (generatePaymentDto.assigneeId) {
        assigneeData = await this.orgUserService.getUserById(
          generatePaymentDto.assigneeId,
        );
      }

      // Create timeline entry for payment generation with tax information
      const timelineEntry = await this.leadService.createTimelineEntry(
        {
          lead: lead.data._id.toString(),
          leadType: lead.data.type,
          action: LeadTimelineAction.PAYMENT_GENERATED,
          performedBy: new Types.ObjectId(userId) || null,
          performedByType: UserType.ORGANIZATION_USER,
          userVisible: true,
          metadata: {
            paymentId: payment[0]._id,
            paymentAssignment: paymentAssignment[0],
            amount: priceBreakdown.originalPrice, // Final amount including tax
            baseAmount: generatePaymentDto.amount, // Base amount before tax
            taxBreakdown: priceBreakdown.taxBreakdown,
            totalTaxAmount: priceBreakdown.totalTaxAmount,
            assignee: assigneeData,
            paymentStatus: PaymentStatus.PENDING,
            orderId: order.id,
            serviceName: lead.data.plan.service.name,
            leadData: lead.data,
            finalPrice: priceBreakdown.finalPrice,
          } as IPaymentTimelineMetadata,
        },
        session,
      );

      // Create payment assigned timeline entry if needed
      if (generatePaymentDto.assigneeId) {
        await this.leadService.createTimelineEntry({
          lead: lead.data._id.toString(),
          leadType: lead.data.type,
          action: LeadTimelineAction.PAYMENT_ASSIGNED,
          performedBy: new Types.ObjectId(userId) || null,
          performedByType: UserType.ORGANIZATION_USER,
          userVisible: false,
          metadata: {
            paymentId: payment[0]._id,
            paymentAssignment: paymentAssignment[0],
            amount: priceBreakdown.originalPrice, // Final amount including tax
            baseAmount: generatePaymentDto.amount, // Base amount before tax
            taxBreakdown: priceBreakdown.taxBreakdown,
            totalTaxAmount: priceBreakdown.totalTaxAmount,
            assignee: assigneeData?.data,
            paymentStatus: PaymentStatus.PENDING,
            orderId: order.id,
            serviceName: lead.data.plan.service.name,
            leadData: lead.data,
            finalPrice: priceBreakdown.finalPrice,
          } as IPaymentTimelineMetadata,
        });
      }

      // Send email to user with updated amount including taxes
      const user = await this.userService.findById(
        lead.data.createdBy._id.toString(),
      );
      if (user) {
        this.mailService.sendPaymentLinkEmail(
          user.data.user.email,
          user.data.user.fullName,
          {
            serviceName: CONSTANTS[lead.data.plan.name],
            orderId: lead.data.leadNo || order.id,
            amount: priceBreakdown.finalPrice, // Send final amount including tax
            paymentLink: `${this.configService.get('APP_URL')}/dashboard/services/service-details/${lead.data._id}`,
          },
        );
      }

      // Send email to super admin
      const superAdminEmail =
        this.configService.get<string>('SUPER_ADMIN_EMAIL');
      if (superAdminEmail) {
        this.mailService.sendPaymentLinkAdminNotification(superAdminEmail, {
          ticketId: lead.data._id.toString(),
          ticketNo: lead.data.leadNo || order.id,
          amount: priceBreakdown.finalPrice, // Send final amount including tax
          userName: user?.data?.user?.fullName || 'User',
          adminPanelLink: `${this.configService.get('APP_ADMIN_URL')}/ticket-detail/${lead.data._id}`,
        });
      }

      await session.commitTransaction();

      return {
        payment: payment[0],
        paymentAssignment: paymentAssignment[0],
        timelineEntry,
      };
    } catch (error) {
      console.log('error :>> ', error);
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async createPaymentAssignment(
    paymentId: Types.ObjectId | null,
    generatePaymentDto: GeneratePaymentDto,
    session: ClientSession,
  ) {
    return this.paymentAssignmentModel.create(
      [
        {
          paymentId: paymentId || null,
          assigneeId: generatePaymentDto.assigneeId
            ? new Types.ObjectId(generatePaymentDto.assigneeId)
            : null,
          amount: generatePaymentDto.amount || null,
          hourlyRate: generatePaymentDto.hourlyRate,
          percentageShare: generatePaymentDto.percentageShare,
          comment: generatePaymentDto.comment,
          lead: new Types.ObjectId(generatePaymentDto.leadId),
        },
      ],
      { session },
    );
  }

  async updatePaymentStatus(verifyPaymentDto: VerifyPaymentDto) {
    const paymentDetails = await this.razorpay.payments.fetch(
      verifyPaymentDto.razorpay_payment_id,
    );
    const payment: any = await this.paymentModel
      .findOne({
        orderId: verifyPaymentDto.razorpay_order_id,
      })
      .populate({
        path: 'planId',
        model: 'Plan',
      })
      .populate({
        path: 'coupon',
        model: 'Coupon',
      });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status === PaymentStatus.COMPLETED) {
      return payment;
    }

    const session = await this.paymentModel.startSession();
    session.startTransaction();

    try {
      // Update payment status
      payment.status = PaymentStatus.COMPLETED;
      payment.paymentMethod = paymentDetails.method || 'Razorpay';
      payment.paymentId = verifyPaymentDto.razorpay_payment_id;
      await payment.save({ session });

      // Update existing timeline entry
      const updatedTimelineEntry =
        await this.leadService.updateTimelineEntryByPaymentIdAndStatus(
          payment._id.toString(),
          PaymentStatus.PENDING,
          {
            metadata: {
              paymentStatus: PaymentStatus.COMPLETED,
            } as IPaymentTimelineMetadata,
          },
          session,
        );

      await this.leadService.createTimelineEntry(
        {
          lead: updatedTimelineEntry.lead, // Assuming userId is actually leadId
          leadType: updatedTimelineEntry.leadType,
          action:
            payment.status === PaymentStatus.COMPLETED
              ? LeadTimelineAction.PAYMENT_COMPLETED
              : LeadTimelineAction.PAYMENT_FAILED,
          performedBy: null,
          performedByType: UserType.SYSTEM,
          metadata: {
            paymentId: payment._id,
            paymentStatus: payment.status,
            paymentAssignmentId:
              updatedTimelineEntry.metadata.paymentAssignmentId,
            amount: updatedTimelineEntry.metadata.amount,
            assigneeId: updatedTimelineEntry.metadata.assigneeId,
            finalPrice: updatedTimelineEntry.metadata.finalPrice,
          } as IPaymentTimelineMetadata,
        },
        session,
      );

      // For generate Payment Invoice as we are setting rate as plan price
      payment.planId.price = payment.amount;

      setImmediate(() => this.generateAndUploadInvoice(payment));

      // Remove the user from Redis tracking
      await this.redisService.removeUserFromTracking(payment.userId.toString());

      await session.commitTransaction();
      return { payment };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async getRevenueAnalytics(filters: RevenueAnalyticsDto) {
    const mainPeriodData = await this.getPeriodData(
      filters.startDate,
      filters.endDate,
      filters,
    );

    let comparisonPeriodData = null;
    if (filters.startDate1 && filters.endDate1) {
      comparisonPeriodData = await this.getPeriodData(
        filters.startDate1,
        filters.endDate1,
        filters,
      );
    }

    return getSuccessResponse(
      {
        mainPeriod: {
          dateRange: {
            startDate: new Date(filters.startDate),
            endDate: new Date(filters.endDate),
          },
          ...mainPeriodData,
        },
        comparisonPeriod: comparisonPeriodData
          ? {
              dateRange: {
                startDate: new Date(filters.startDate1),
                endDate: new Date(filters.endDate1),
              },
              ...comparisonPeriodData,
            }
          : null,
        timeAggregation: filters.timeAggregation,
      },
      HttpResponseMessage.OK,
    );
  }

  private async getPeriodData(
    startDate: string,
    endDate: string,
    filters: RevenueAnalyticsDto,
  ) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const matchStage: any = {
      status: PaymentStatus.COMPLETED,
      updatedAt: { $gte: start, $lte: end },
    };

    const dateFormat = {
      [TimeAggregation.DAILY]: '%Y-%m-%d',
      [TimeAggregation.WEEKLY]: '%Y-W%V',
      [TimeAggregation.MONTHLY]: '%Y-%m',
      [TimeAggregation.YEARLY]: '%Y',
    };

    const pipeline: PipelineStage[] = [
      { $match: matchStage },
      {
        $addFields: {
          planIdObj: { $toObjectId: '$planId' },
        },
      },
      {
        $lookup: {
          from: 'plans',
          localField: 'planIdObj',
          foreignField: '_id',
          as: 'plan',
        },
      },
      { $unwind: '$plan' },
      {
        $addFields: {
          'plan.serviceObj': { $toObjectId: '$plan.service' },
        },
      },
      {
        $lookup: {
          from: 'services',
          localField: 'plan.serviceObj',
          foreignField: '_id',
          as: 'service',
        },
      },
      { $unwind: '$service' },
      {
        $lookup: {
          from: 'countries',
          localField: 'service.countries',
          foreignField: '_id',
          as: 'countries',
        },
      },
    ];

    if (filters.serviceIds?.length) {
      pipeline.push({
        $match: {
          'service._id': {
            $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    if (filters.countryIds?.length) {
      pipeline.push({
        $match: {
          'countries._id': {
            $in: filters.countryIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }
    
    pipeline.push(
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format:dateFormat[filters.timeAggregation], date: "$updatedAt", timezone: "Asia/Kolkata" },
            },
            serviceId: '$service._id',
            serviceName: '$service.name',
          },
          totalRevenue: { $sum: '$finalPrice' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.date',
          services: {
            $push: {
              serviceId: '$_id.serviceId',
              serviceName: '$_id.serviceName',
              revenue: '$totalRevenue',
              count: '$count',
            },
          },
          totalRevenue: { $sum: '$totalRevenue' },
        },
      },
      { $sort: { _id: 1 } },
    );

    // In getPeriodData function

    const revenueData = await this.paymentModel.aggregate(pipeline);
    // Generate all time periods and fill missing data
    const allPeriods = this.generateAllPeriods(
      start,
      end,
      filters.timeAggregation,
    );
    const filledRevenueData =
      filters.timeAggregation === TimeAggregation.WEEKLY
        ? revenueData
        : allPeriods.map((period) => {
            let periodStart: Date;
            let periodEnd: Date;
            let periodId: string;
            switch (filters.timeAggregation) {
              case TimeAggregation.DAILY:
              periodStart = new Date(period);
              periodEnd = new Date(periodStart);
              periodEnd.setTime(periodEnd.getTime() + 24 * 60 * 60 * 1000); // Add 24 hours in milliseconds
              periodId = periodStart.toISOString();

              break;

              case TimeAggregation.WEEKLY:
                periodStart = new Date(period);
                periodEnd = new Date(periodStart);
                periodEnd.setDate(periodEnd.getDate() + 7);
                periodId = this.getWeekYear(periodStart);

                break;

              case TimeAggregation.MONTHLY:
                const [yearStr, monthStr] = period.split('-');
                periodStart = new Date(
                  parseInt(yearStr),
                  parseInt(monthStr) - 1,
                  1,
                );
                periodEnd = new Date(periodStart);
                periodEnd.setMonth(periodEnd.getMonth() + 1);
                periodId = `${periodStart.getFullYear()}-${String(periodStart.getMonth() + 1).padStart(2, '0')}`;

                break;

              case TimeAggregation.YEARLY:
                periodStart = new Date(parseInt(period), 0, 1);
                periodEnd = new Date(periodStart);
                periodEnd.setFullYear(periodEnd.getFullYear() + 1);
                periodId = periodStart.getFullYear().toString();

                break;
            }

            const existingData = revenueData.find((data) => {
              const dataDate = new Date(data._id);
              return dataDate >= periodStart && dataDate < periodEnd;
            });

            return {
              _id: period,
              services: existingData?.services || [],
              totalRevenue: existingData?.totalRevenue || 0,
            };
          });

    const serviceSummaryPipeline: PipelineStage[] = [
      { $match: matchStage },
      {
        $addFields: {
          planIdObj: { $toObjectId: '$planId' },
        },
      },
      {
        $lookup: {
          from: 'plans',
          localField: 'planIdObj',
          foreignField: '_id',
          as: 'plan',
        },
      },
      { $unwind: '$plan' },
      {
        $addFields: {
          'plan.serviceObj': { $toObjectId: '$plan.service' },
        },
      },
      {
        $lookup: {
          from: 'services',
          localField: 'plan.serviceObj',
          foreignField: '_id',
          as: 'service',
        },
      },
      { $unwind: '$service' },
    ];

    if (filters.serviceIds?.length) {
      serviceSummaryPipeline.push({
        $match: {
          'service._id': {
            $in: filters.serviceIds.map((id) => new Types.ObjectId(id)),
          },
        },
      });
    }

    serviceSummaryPipeline.push({
      $group: {
        _id: {
          serviceId: '$service._id',
          serviceName: '$service.name',
        },
        totalRevenue: { $sum: '$finalPrice' },
        totalTransactions: { $sum: 1 },
        avgRevenue: { $avg: '$finalPrice' },
      },
    });

    const serviceSummary = await this.paymentModel.aggregate(
      serviceSummaryPipeline,
    );

    const overallSummary = {
      totalRevenue: filledRevenueData.reduce(
        (sum, period) => sum + period.totalRevenue,
        0,
      ),
      totalTransactions: filledRevenueData.reduce(
        (sum, period) =>
          sum +
          period.services.reduce(
            (serviceSum, service) => serviceSum + service.count,
            0,
          ),
        0,
      ),
      avgRevenue:
        filledRevenueData.reduce(
          (sum, period) => sum + period.totalRevenue,
          0,
        ) /
        Math.max(
          filledRevenueData.reduce(
            (sum, period) =>
              sum +
              period.services.reduce(
                (serviceSum, service) => serviceSum + service.count,
                0,
              ),
            0,
          ),
          1,
        ),
    };

    return {
      revenue: filledRevenueData,
      serviceSummary,
      overallSummary,
    };
  }
 
  

  async updatePaymentLeads(paymentId: string, leadId: string) {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    payment.lead = new Types.ObjectId(leadId);
    return await payment.save();
  }

  async getPaymentByLeadIdAndStatus(data: {
    leadId: string;
    paymentStatus: PaymentStatus;
  }) {
    const payment = await this.paymentModel.find({
      lead: new Types.ObjectId(data.leadId),
      status: data.paymentStatus,
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  async getLatestAssignmentForPartner(leadId: string, partnerId: string) {
    return this.paymentAssignmentModel
      .findOne({
        lead: new Types.ObjectId(leadId),
        assigneeId: new Types.ObjectId(partnerId),
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  private generateAllPeriods(
    start: Date,
    end: Date,
    aggregation: TimeAggregation,
  ): string[] {
    const periods: string[] = [];
    const current = new Date(start);
    const startHours = current.getUTCHours();
    const startMinutes = current.getUTCMinutes();

    while (current <= end) {
      const periodDate = new Date(current);
      periodDate.setUTCHours(startHours, startMinutes, 0, 0);

      switch (aggregation) {
        case TimeAggregation.DAILY:
          periods.push(periodDate.toISOString());
          current.setDate(current.getDate() + 1);
          break;

        case TimeAggregation.WEEKLY:
          periods.push(periodDate.toISOString());
          current.setDate(current.getDate() + 7);
          break;

        case TimeAggregation.MONTHLY:
          periods.push(periodDate.toISOString());
          current.setMonth(current.getMonth() + 1);
          break;

        case TimeAggregation.YEARLY:
          periods.push(periodDate.toISOString());
          current.setFullYear(current.getFullYear() + 1);
          break;
      }
    }
    return periods;
  }

  private getWeekYear(date: Date): string {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const week =
      Math.floor(
        (d.getTime() - new Date(d.getFullYear(), 0, 4).getTime()) /
          86400000 /
          7,
      ) + 1;
    return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
  }

  async getPaymentsByLeadIdsAndStatus(data: {
    leadIds: string[];
    paymentStatus: PaymentStatus;
  }) {
    return this.paymentModel.find({
      lead: { $in: data.leadIds.map((id) => new Types.ObjectId(id)) },
      status: data.paymentStatus,
    });
  }

  async findPaymentByUserId(userId: string): Promise<Payment | null> {
    return this.paymentModel.findOne({ userId }).exec();
  }

  //generateInvoiceByPaymentId
  async regenerateInvoice(paymentId: string) {
    const payment = await this.paymentModel
      .findById(paymentId)
      .populate({
        path: 'planId',
        select: 'name description service sacCode descriptionOfCode',
        populate: {
          path: 'service',
          select: 'name',
        },
      })
      .lean();

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    await this.generateAndUploadInvoice(payment as any);

    const updatedPayment = await this.paymentModel.findById(paymentId);

    return {
      message: 'Invoice generated successfully',
      invoiceUrl: updatedPayment.invoiceUrl,
      paymentId: updatedPayment._id,
    };
  }

  async updateTaxDetails(updateTaxDetailsDto: UpdateTaxDetailsDto) {
    const session = await this.paymentModel.startSession();
    session.startTransaction();

    try {
      // Get the timeline entry
      const timelineEntry = await this.leadService.getTimelineEntryById(
        updateTaxDetailsDto.timelineEntryId,
      );

      if (!timelineEntry) {
        throw new NotFoundException('Timeline entry not found');
      }

      // Case 1: If taxDetails are not provided, return the timeline entry
      if (!updateTaxDetailsDto.taxDetails) {
        await session.commitTransaction();
        return {
          timelineEntry,
          payment: null, // Maintain response structure
        };
      }

      // Case 2: If taxDetails are provided, proceed with update
      const paymentId = timelineEntry.metadata.paymentId;
      if (!paymentId) {
        throw new NotFoundException(
          'Payment ID not found in timeline metadata',
        );
      }

      // Find the payment
      const payment: any = await this.paymentModel
        .findById(paymentId)
        .populate({
          path: 'planId',
          model: 'Plan',
          populate: {
            path: 'service',
            model: 'Service',
          },
        })
        .session(session);

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      // Validate tax details
      const country = payment.planId.service.countries[0];
      const isValid = await this.taxService.validateTaxDetails(
        updateTaxDetailsDto.taxDetails.taxNumber,
        country.identifier,
      );

      if (!isValid) {
        throw new BadRequestException('Invalid tax number format');
      }

      // Update payment with new tax details
      payment.taxDetails = {
        taxNumber: updateTaxDetailsDto.taxDetails.taxNumber,
        companyName: updateTaxDetailsDto.taxDetails.companyName,
        companyAddress: updateTaxDetailsDto.taxDetails.companyAddress,
        additionalDetails: updateTaxDetailsDto.taxDetails.additionalDetails,
      };

      const updatedPayment = await payment.save({ session });

      // Update timeline entry with new tax details
      const updatedTimelineEntry = await this.leadService.updateTimelineEntry(
        updateTaxDetailsDto.timelineEntryId,
        {
          metadata: {
            ...timelineEntry.metadata,
            taxDetails: updateTaxDetailsDto.taxDetails,
          },
        },
        session,
      );

      await session.commitTransaction();

      return {
        payment: updatedPayment,
        timelineEntry: updatedTimelineEntry,
      };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  // generateInvoiceNumber = (payment: IPayment): string => {
  //   if (
  //     !payment.createdAt ||
  //     !payment.planId?.sacCode ||
  //     !payment.planId?.name
  //   ) {
  //     throw new Error('Missing required fields for invoice generation.');
  //   }

  //   const sacCode = payment.planId.sacCode || 'NA'; // Use SAC code if available
  //   const planName = payment.planId.name
  //     .replace(/\s+/g, '')
  //     .slice(0, 3)
  //     .toUpperCase(); // First 3 chars, no spaces
  //   const timestamp = Math.floor(Date.now() / 1000); // Unix timestamp in seconds

  //   return `INV-${sacCode}-${planName}-${timestamp}`;
  // };

  generateInvoiceNumber = async (payment: IPayment): Promise<string> => {
    if (!payment.createdAt || !payment.planId?.name) {
      throw new Error('Missing required fields for invoice generation.');
    }
    const date = new Date(payment.createdAt);
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    // Get country code from the country document
    const countryCode = payment.planId.service?.countries?.[0]?.code || 'XX';

    // Get financial year start and end dates
    const currentYear =
      date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
    const startOfFinancialYear = new Date(currentYear, 3, 1, 0, 0, 0, 0); // April 1st
    const endOfFinancialYear = new Date(
      currentYear + 1,
      2,
      31,
      23,
      59,
      59,
      999,
    ); // March 31st

    // Count completed payments for current financial year
    const completedPaymentsCount = await this.paymentModel.countDocuments({
      status: PaymentStatus.COMPLETED,
      createdAt: {
        $gte: startOfFinancialYear,
        $lte: endOfFinancialYear,
      },
    });

    const sequenceNumber = completedPaymentsCount + 1;
    const inv = `${countryCode}${year}${month}${day}${sequenceNumber}`;
    return inv;
  };

  async getGSTPayments(getGSTPaymentsDto: GetGSTPaymentsDto) {
    const query: any = {
      status: PaymentStatus.COMPLETED,
    };

    if (getGSTPaymentsDto.startDate && getGSTPaymentsDto.endDate) {
      query.createdAt = {
        $gte: getGSTPaymentsDto.startDate,
        $lte: getGSTPaymentsDto.endDate,
      };
    }

    if (getGSTPaymentsDto.gst) {
      query['taxDetails.taxNumber'] = getGSTPaymentsDto.gst;
    }

    const sortOrder = getGSTPaymentsDto.sort === PaymentSort.LATEST ? -1 : 1;

    const payments: any = await this.paymentModel
      .find(query)
      .sort({ updatedAt: sortOrder })
      .populate({
        path: 'planId',
        select: 'name sacCode service invoiceUrl',
        populate: {
          path: 'service',
          select: 'name countries',
          populate: {
            path: 'countries',
            select: '_id name code',
          },
        },
      })
      .populate({
        path: 'userId',
        select: 'fullName country state',
      })
      .lean();

    let filteredPayments = payments;

    if (
      getGSTPaymentsDto.countryIds &&
      getGSTPaymentsDto.countryIds.length > 0
    ) {
      filteredPayments = payments.filter((payment) => {
        // Check if the payment has service countries that match any of the requested countryIds
        const serviceCountries = payment.planId?.service?.countries || [];
        return serviceCountries.some((country) =>
          getGSTPaymentsDto.countryIds.includes(country._id.toString()),
        );
      });
    }
    const total = filteredPayments.length;
    const skip = (getGSTPaymentsDto.page - 1) * getGSTPaymentsDto.limit;
    const paginatedPayments = filteredPayments.slice(
      skip,
      skip + getGSTPaymentsDto.limit,
    );

    const formattedPayments = paginatedPayments.map((payment) => {
      // const isMaharashtra = payment.taxDetails?.taxNumber?.startsWith('27');

      // let igst = 0;
      // let cgst = 0;
      // let sgst = 0;

      // if (isMaharashtra) {
      //   // For Maharashtra, divide the total tax amount equally between CGST and SGST
      //   cgst = totalTaxAmount / 2;
      //   sgst = totalTaxAmount / 2;
      // } else {
      //   // For other states, the entire tax amount is IGST
      //   igst = totalTaxAmount;
      // }
      const ismaharashtra= payment.userId?.state?.toLowerCase() === 'maharashtra';
      const isMaharashtra = payment.taxDetails?.taxNumber
        ? payment.taxDetails?.taxNumber.startsWith('27')
        : true && true;
      const totalTaxAmount = payment.totalTaxAmount || 0;

      let igst = 0;
      let cgst = 0;
      let sgst = 0;

      if (!ismaharashtra || !isMaharashtra) {
        igst = totalTaxAmount;
      } else {
        cgst = totalTaxAmount / 2;
        sgst = totalTaxAmount / 2;
      }
      return {
        _id: payment._id,
        GSTIN: payment.taxDetails?.taxNumber || 'N/A',
        ClientName: payment.userId?.fullName || 'N/A',
        InvoiceNo: payment.invoiceNo || 'N/A',
        InvoiceDate: payment.invoiceDate || 'N/A',
        InvoiceValue: payment.finalPrice || payment.amount,
        invoiceUrl: payment.invoiceUrl,
        Rate: payment.taxBreakdown?.[0]?.percentage || 18,
        TaxableValue: payment.amount,
        igst:payment?.IGST ?? igst ,
        cgst:payment?.CGST ?? cgst,
        sgst:payment?.SGST ?? sgst,
        sacCode: payment.planId?.sacCode || 'N/A',
        couponDiscount: payment.discountAmount || 'N/A',
      };
    });

    return {
      payments: formattedPayments,
      total,
      page: getGSTPaymentsDto.page,
      limit: getGSTPaymentsDto.limit,
    };
  }

  async getPaymentsByLeadStatusAndType(data: {
    leadIds: string[];
    paymentStatus: PaymentStatus;
    leadType?: LeadType;
    leadStatus?: NewLeadStatus | WipLeadStatus;
    startDate?: Date;
    endDate?: Date;
  }): Promise<{ payments: any; leadIds: any }> {
    const leadFilter: any = {
      _id: { $in: data.leadIds.map((id) => new Types.ObjectId(id)) },
    };

    if (data.leadType) {
      leadFilter.type = data.leadType;
    }

    if (data.leadStatus) {
      if (
        data.leadStatus === NewLeadStatus.CONVERTED &&
        data.leadType === LeadType.NEW
      ) {
        leadFilter.type = LeadType.WIP;
        leadFilter.converted = true;
      } else {
        leadFilter.status = data.leadStatus;
      }
    }

    // Add date range filter for leads if both start and end dates are provided
    if (data.startDate && data.endDate) {
      leadFilter.updatedAt = {
        $gte: new Date(data.startDate),
        $lte: new Date(data.endDate),
      };
    }

    const leads = await this.leadModel.find(leadFilter).select('_id').lean();
    const leadIds = leads.map((lead) => lead._id);

    const paymentFilter: any = {
      lead: { $in: leadIds },
      status: data.paymentStatus,
    };

    // // Add date range filter if both start and end dates are provided
    // if (data.startDate && data.endDate) {
    //   paymentFilter.closedAt = {
    //     $gte: new Date(data.startDate),
    //     $lte: new Date(data.endDate),
    //   };
    // }

    return {
      payments: await this.paymentModel.find(paymentFilter),
      leadIds: leadIds,
    };
  }

  async getClientInformation(getClientInformationDto: GetClientInformationDto) {
    try {

      // Build query based on filters
    const userQuery: any = {};
     // Date filter - if provided, filter users created within the date range
     if (getClientInformationDto.startDate && getClientInformationDto.endDate) {
      userQuery.createdAt = {
        $gte: new Date(getClientInformationDto.startDate),
        $lte: new Date(getClientInformationDto.endDate)
      };
    }
    
      // Get all users matchi
      // ng the query
    const users = await this.userModel.find(userQuery)
    .select('-password -refreshToken')
    .lean();
  
  if (!users || users.length === 0) {
    return { clients: [], totalCount: 0 ,  page: getClientInformationDto.page || 1,
      limit: getClientInformationDto.limit || 10,
      totalPages: 0};
  }
  
  // Process each user to get their payment information
  const allClients = await Promise.all(
    users.map(async (user) => {
      const userId = user._id.toString();
      // Get all completed payments for this user
      const payments:any= await this.paymentModel.find({
        userId: userId,
      })
      .populate([{
        path: 'planId',
        model:'Plan',
        select: 'name service',
        populate: {
          path: 'service',
          model:'Service',
          select: 'name _id'
        }
      },{
        path: 'lead',
        model:'Lead',
        select: 'leadNo',
        
      }]);
      // // Extract unique services from payments
      const serviceNames = [...new Set(
        payments
          .filter(payment => payment.planId && payment?.planId?.service)
          .map(payment => payment?.planId?.service?.name)
      )];

      const serviceIds = [...new Set(
        payments
          .filter(payment => payment.planId && payment?.planId?.service)
          .map(payment => payment?.planId?.service?._id.toString())
      )];
      
      // Calculate total payment amount
      const totalPayment = payments.reduce((sum, payment) => {
        return sum + (payment.finalPrice || 0);
      }, 0);

      // Determine payment status based on total payment
      const paymentStatus = totalPayment > 0 ? 'paid' : 'unpaid';
      
      // Format the response
      return {
        clientInfo: {
          id: user._id,
          name: user.fullName || 'N/A',
          email: user.email || 'N/A',
          phoneNumber: user.phone || 'N/A',
          address: user.address || 'N/A',
          country: user.country|| 'N/A',
          state: user.state || 'N/A',
          serviceNames,
          serviceIds,
          totalPayment,
          paymentStatus
        },
        paymentInfo: {
          payments: payments.map(payment => ({
            id: payment._id,
            leadId: payment.lead?._id || 'N/A',
            leadNo: payment.lead?.leadNo || 'N/A',
            amount: payment.finalPrice,
            date: payment.updatedAt || payment.createdAt,
            gstNumber: payment.taxDetails?.taxNumber || 'N/A',
            serviceName:payment?.planId?.service?.name || 'N/A',
            planName: payment?.planId?.name || 'N/A',
            
          })),
          totalPayment,
          paymentStatus
        }
      };
    })
  );

  // Apply service filter if provided
  let filteredClients = allClients;
  if (getClientInformationDto.serviceIds && getClientInformationDto.serviceIds.length > 0) {
    filteredClients = allClients.filter(client => {
      return getClientInformationDto.serviceIds.some((serviceId:string) => 
        client.clientInfo.serviceIds.includes(serviceId)
      );
    });
  }
  // Apply payment status filter if provided
  if (getClientInformationDto.paymentStatus) {
    filteredClients = filteredClients.filter(client => 
      client.paymentInfo.paymentStatus === getClientInformationDto.paymentStatus
    );
  }

    // Apply pagination
    const page = getClientInformationDto.page || 1;
    const limit = getClientInformationDto.limit || 10;
    const totalCount = filteredClients.length;
    const totalPages = Math.ceil(totalCount / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedClients = filteredClients.slice(startIndex, endIndex);
  return { 
    clients:paginatedClients,
    totalCount,
    page,
    limit,
    totalPages
  };
  }
     
    catch(error) {
      this.logger.error('Error fetching client information:', error);
    throw error instanceof HttpException 
      ? error 
      : new InternalServerErrorException('Failed to fetch client information');
  }

    }
  
    async updateTaxDetail(updatetaxDetailDto:UpdateTaxDetailDto){

      const { orderId, taxDetails } = updatetaxDetailDto;

      if (!orderId) {
        throw new BadRequestException('Order ID is required');
      }


      const payment = await this.paymentModel.findOne({orderId});
      if(!payment){
        throw new NotFoundException('Payment not found');
      }
      if (taxDetails){
      payment.taxDetails =taxDetails;
      }
      await payment.save();
      return payment;

    }

  }