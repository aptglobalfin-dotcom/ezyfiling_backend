import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { LeadService } from './lead.service';
import { UploadLeadDocsDto } from './dto/upload-lead-docs.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { ReassignLeadDto } from './dto/reassign-lead.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { LeadFilterDto } from './dto/lead-filter.dto';
import { ExtractUserId } from '../../common/decorators/extract-userid';
import { VerifyDocumentDto } from './dto/verify-document.dto';
import { CreateLeadChatDto } from './dto/create-lead-chat.dto';
import { GetMyLeadDto } from './dto/get-my-lead';
import { PaymentService } from '../payment/payment.service';
import { ServicePlanService } from '../service/services/service.service';
import { CouponType, PlanName, PriceType } from '../service/enums';
import { getSuccessResponse } from 'src/utils/response/success.response';
import { HttpResponseMessage } from 'src/common/enums/http-response-message';
import { UpdateLeadPriorityDto } from './dto/update-lead-priority.dto';
import { ServiceType } from '../service/enums';
import { LeadAnalyticsDto } from './dto/lead-analytics.dto';
import { CreateOrderDto } from '../payment/dto/create-order.dto';
import { LeadPaymentSummaryDto } from './dto/lead-payment-summary.dto';
import { AnalyticsDto } from './dto/analytics.dto';
import { TaxService } from '../payment/services/tax.service';

@Controller({
  version: '1',
  path: 'leads',
})
export class LeadController {
  constructor(
    private readonly leadService: LeadService,
    private readonly servicePlanService: ServicePlanService,
    private readonly paymentService: PaymentService,
    private readonly taxService: TaxService,
  ) {}

  @Post('price-breakdown')
  async getPriceBreakdown(
    @ExtractUserId() userId,
    @Body() createLeadDto: CreateLeadDto,
  ) {
    // Get plan details including amount
    const plan = await this.servicePlanService.getPlanById(
      createLeadDto.planId,
    );
    const service = plan.data.service;
    const country = service.countries[0]; // Assuming first country for now

    let discountAmount = 0;
    let finalAmount = plan.data.price;
    let couponDetails = null;

    // Handle GST filing plans with special pricing
    if (
      service.name === ServiceType.GST_FILING &&
      (plan.data.name === PlanName.GST_NIL_RETURN ||
        plan.data.name === PlanName.GST_RETURN_NORMAL)
    ) {
      // Validate that questions are provided for GST filing plans
      if (
        !createLeadDto.questionAnswers ||
        createLeadDto.questionAnswers.length === 0
      ) {
        throw new BadRequestException(
          'Question answers are required for GST filing',
        );
      }

      // Create a map of question answers for easy access
      const answersMap = new Map(
        createLeadDto.questionAnswers.map((qa) => [qa.key, qa.value]),
      );

      // Validate required questions and parse dates
      const lastMonth = new Date(answersMap.get('lastMonth'));
      const tillMonth = new Date(answersMap.get('tillMonth'));

      if (isNaN(lastMonth.getTime()) || isNaN(tillMonth.getTime())) {
        throw new BadRequestException('Invalid date format');
      }

      // Calculate months difference
      const monthsDiff =
        (tillMonth.getFullYear() - lastMonth.getFullYear()) * 12 +
        (tillMonth.getMonth() - lastMonth.getMonth());

      if (monthsDiff <= 0) {
        throw new BadRequestException('End date must be after start date');
      }

      // Calculate total base amount first
      const totalBaseAmount = plan.data.price * monthsDiff; // gst case we consider 1 month later
      finalAmount = totalBaseAmount;

      // Now apply discount on total amount if coupon exists
      if (createLeadDto.couponCode) {
        const discount = await this.servicePlanService.getDiscountedPlanPrice(
          createLeadDto.planId,
          createLeadDto.couponCode,
          userId,
        );
        // Apply coupon discount directly to total amount
        if (discount.coupon.type === CouponType.PERCENTAGE) {
          discountAmount = Number(
            (totalBaseAmount * (discount.coupon.value / 100)).toFixed(2),
          );
        } else {
          discountAmount = Number(discount.coupon.value.toFixed(2));
        }
        finalAmount = totalBaseAmount - discountAmount;

        // Ensure final amount is not negative for GST filing plans
        if (finalAmount < 0) {
          throw new BadRequestException(
            'Discount amount cannot exceed total plan price',
          );
        }

        couponDetails = {
          discountAmount: discountAmount,
          couponCode: discount.coupon.code,
        };
      }

      // Recalculate price breakdown with monthly pricing and updated discount
      const monthlyPriceBreakdown = await this.taxService.calculateTaxes(
        finalAmount,
        country.identifier,
        'INR',
      );

      return getSuccessResponse(
        {
          basePrice: plan.data.price.toFixed(2),
          amount: totalBaseAmount.toFixed(2),
          monthlyPrice: plan.data.price.toFixed(2),
          numberOfMonths: monthsDiff,
          totalBasePrice: totalBaseAmount.toFixed(2),
          coupon: couponDetails,
          discountAmount: discountAmount.toFixed(2),
          priceAfterDiscount: finalAmount.toFixed(2),
          taxBreakdown: monthlyPriceBreakdown.taxBreakdown.map((tax) => ({
            ...tax,
            amount: tax.amount.toFixed(2),
          })),
          totalTaxAmount: monthlyPriceBreakdown.totalTaxAmount.toFixed(2),
          finalPrice: monthlyPriceBreakdown.finalPrice.toFixed(2),
          currency: monthlyPriceBreakdown.currency,
          amountShare: (monthlyPriceBreakdown.finalPrice / monthsDiff).toFixed(
            2,
          ),
          priceType: plan.data.priceType,
          taxConfig: country.taxConfig?.filter((tax) => tax.isActive) || [],
        },
        HttpResponseMessage.OK,
      );
    }

    // Handle coupon discount for regular plans
    if (createLeadDto.couponCode) {
      const discount = await this.servicePlanService.getDiscountedPlanPrice(
        createLeadDto.planId,
        createLeadDto.couponCode,
        userId,
      );
      discountAmount = discount.discountAmount;
      finalAmount = discount.finalPrice;

      // Ensure final amount is not negative
      if (finalAmount < 0) {
        throw new BadRequestException(
          'Discount amount cannot exceed plan price',
        );
      }

      couponDetails = {
        discountAmount: discount.discountAmount,
        couponCode: discount.coupon.code,
      };
    }

    // For regular plans
    const priceAfterDiscount = plan.data.price - discountAmount;
    const finalPriceBreakdown = await this.taxService.calculateTaxes(
      priceAfterDiscount,
      country.identifier,
      'INR',
    );

    return getSuccessResponse(
      {
        basePrice: plan.data.price.toFixed(2),
        amount: plan.data.price.toFixed(2),
        coupon: couponDetails,
        discountAmount: discountAmount.toFixed(2),
        priceAfterDiscount: priceAfterDiscount.toFixed(2),
        taxBreakdown: finalPriceBreakdown.taxBreakdown.map((tax) => ({
          ...tax,
          amount: tax.amount.toFixed(2),
        })),
        totalTaxAmount: finalPriceBreakdown.totalTaxAmount.toFixed(2),
        finalPrice: finalPriceBreakdown.finalPrice.toFixed(2),
        currency: finalPriceBreakdown.currency,
        priceType: plan.data.priceType,
        taxConfig: country.taxConfig?.filter((tax) => tax.isActive) || [],
      },
      HttpResponseMessage.OK,
    );
  }

  // Create new lead after plan purchase
  @Post()
  async createLead(
    @ExtractUserId() userId: string,
    @Body() createLeadDto: CreateLeadDto,
  ) {
    // Get plan details including amount
    const plan = await this.servicePlanService.getPlanById(
      createLeadDto.planId,
    );
    const service = plan.data.service;
    const country = service.countries[0]; // Assuming first country for now

    let discountAmount = 0;
    let finalAmount = plan.data.price;
    let couponId = null;

    // Validate tax details if required
    if (createLeadDto.taxDetails) {
      const isValidTax = await this.taxService.validateTaxDetails(
        createLeadDto.taxDetails.taxNumber,
        country.identifier,
      );
      if (!isValidTax) {
        throw new BadRequestException('Invalid tax number format');
      }
    }

    // Handle GST filing plans with special pricing
    if (
      service.name === ServiceType.GST_FILING &&
      (plan.data.name === PlanName.GST_NIL_RETURN ||
        plan.data.name === PlanName.GST_RETURN_NORMAL)
    ) {
      // Validate that questions are provided for GST filing plans
      if (
        !createLeadDto.questionAnswers ||
        createLeadDto.questionAnswers.length === 0
      ) {
        throw new BadRequestException(
          'Question answers are required for GST filing',
        );
      }

      // Create a map of question answers for easy access
      const answersMap = new Map(
        createLeadDto.questionAnswers.map((qa) => [qa.key, qa.value]),
      );

      // Validate required questions and parse dates
      const lastMonth = new Date(answersMap.get('lastMonth'));
      const tillMonth = new Date(answersMap.get('tillMonth'));

      if (isNaN(lastMonth.getTime()) || isNaN(tillMonth.getTime())) {
        throw new BadRequestException('Invalid date format');
      }

      // Calculate months difference
      const monthsDiff =
        (tillMonth.getFullYear() - lastMonth.getFullYear()) * 12 +
        (tillMonth.getMonth() - lastMonth.getMonth());

      if (monthsDiff <= 0) {
        throw new BadRequestException('End date must be after start date');
      }

      // Calculate total base amount first
      const totalBaseAmount = plan.data.price * monthsDiff;
      finalAmount = totalBaseAmount;

      // Now apply discount on total amount if coupon exists
      if (createLeadDto.couponCode) {
        const discount = await this.servicePlanService.getDiscountedPlanPrice(
          createLeadDto.planId,
          createLeadDto.couponCode,
          userId,
        );
        // Apply coupon discount directly to total amount
        if (discount.coupon.type === CouponType.PERCENTAGE) {
          discountAmount = parseInt(
            (totalBaseAmount * (discount.coupon.value / 100)).toFixed(2),
          );
        } else {
          discountAmount = parseInt(discount.coupon.value.toFixed(2)); // as we calculate the discount for one plan
        }
        finalAmount = totalBaseAmount - discountAmount;

        // Ensure final amount is not negative for GST filing plans
        if (finalAmount < 0) {
          throw new BadRequestException(
            'Discount amount cannot exceed total plan price',
          );
        }

        couponId = discount.coupon.id;
      }

      // Calculate tax on the final discounted amount
      const monthlyPriceBreakdown = await this.taxService.calculateTaxes(
        finalAmount,
        country.identifier,
        'INR',
      );

      const createOrderDto: CreateOrderDto = {
        amount: totalBaseAmount,
        amountShare: parseFloat(
          (monthlyPriceBreakdown.finalPrice / monthsDiff).toFixed(2),
        ),
        planId: createLeadDto.planId,
        userId: userId,
        currency: monthlyPriceBreakdown.currency,
        couponId: couponId,
        discountAmount: discountAmount,
        taxBreakdown: monthlyPriceBreakdown.taxBreakdown,
        totalTaxAmount: monthlyPriceBreakdown.totalTaxAmount,
        taxDetails: createLeadDto.taxDetails,
        planMetadata: createLeadDto.questionAnswers,
        finalPrice: monthlyPriceBreakdown.finalPrice,
      };

      const order = await this.paymentService.createOrder(createOrderDto);
      return getSuccessResponse(
        {
          orderId: order.id,
          amount: totalBaseAmount,
          currency: order.currency,
          discountAmount: discountAmount,
          taxBreakdown: monthlyPriceBreakdown.taxBreakdown,
          totalTaxAmount: monthlyPriceBreakdown.totalTaxAmount,
          finalPrice: monthlyPriceBreakdown.finalPrice,
        },
        HttpResponseMessage.CREATED,
      );
    }

    if (
      plan.data.priceType === PriceType.LUMPSUM ||
      plan.data.priceType === PriceType.NON_FIXED
    ) {
      return await this.leadService.createLead(createLeadDto, userId);
    } else {
      // Handle coupon discount for regular plans
      if (createLeadDto.couponCode) {
        const discount = await this.servicePlanService.getDiscountedPlanPrice(
          createLeadDto.planId,
          createLeadDto.couponCode,
          userId,
        );
        discountAmount = discount.discountAmount;
        finalAmount = discount.finalPrice;

        // Ensure final amount is not negative
        if (finalAmount < 0) {
          throw new BadRequestException(
            'Discount amount cannot exceed plan price',
          );
        }

        couponId = discount.coupon._id;
      }

      // For regular plans, calculate price after discount
      const priceAfterDiscount = plan.data.price - discountAmount;

      // Calculate tax on the discounted amount
      const priceBreakdown = await this.taxService.calculateTaxes(
        priceAfterDiscount,
        country.identifier,
        'INR',
      );

      // Create payment order with plan amount and tax details
      const createOrderDto: CreateOrderDto = {
        amount: plan.data.price,
        amountShare: priceBreakdown.finalPrice,
        planId: createLeadDto.planId,
        userId: userId,
        currency: priceBreakdown.currency,
        couponId: couponId,
        discountAmount: discountAmount,
        taxBreakdown: priceBreakdown.taxBreakdown,
        totalTaxAmount: priceBreakdown.totalTaxAmount,
        taxDetails: createLeadDto.taxDetails,
        planMetadata: createLeadDto.questionAnswers,
        finalPrice: priceBreakdown.finalPrice,
      };

      const order = await this.paymentService.createOrder(createOrderDto);
      return getSuccessResponse(
        {
          orderId: order.id,
          amount: plan.data.price,
          currency: order.currency,
          discountAmount: discountAmount,
          taxBreakdown: priceBreakdown.taxBreakdown,
          totalTaxAmount: priceBreakdown.totalTaxAmount,
          finalPrice: priceBreakdown.finalPrice,
        },
        HttpResponseMessage.CREATED,
      );
    }
  }

  // Upload documents for lead
  @Post(':id/documents')
  uploadDocuments(
    @Param('id') leadId: string,
    @Body() uploadDocsDto: UploadLeadDocsDto,
  ) {
    return this.leadService.uploadDocuments(leadId, uploadDocsDto);
  }

  @Patch('documents/:documentId/verify')
  verifyDocument(
    @Param('documentId') documentId: string,
    @Body() verifyDocumentDto: VerifyDocumentDto,
    @ExtractUserId() userId: string,
  ) {
    return this.leadService.verifyDocument(
      documentId,
      verifyDocumentDto,
      userId,
    );
  }

  @Delete('documents/:documentId')
  deleteDocument(@Param('documentId') documentId: string) {
    return this.leadService.deleteDocument(documentId);
  }

  @Post(':id/chat')
  async addChatMessage(
    @Param('id') leadId: string,
    @ExtractUserId() userId: string,
    @Body() createChatDto: CreateLeadChatDto,
  ) {
    return this.leadService.addChatMessage(leadId, userId, createChatDto);
  }

  @Get('analytics/counts')
  getLeadAnalytics(@Query() leadAnalyticsDto: LeadAnalyticsDto) {
    return this.leadService.getLeadAnalytics(leadAnalyticsDto);
  }

  @Get(':id/chats')
  async getLeadChats(@Param('id') leadId: string) {
    return this.leadService.getLeadChats(leadId);
  }

  // Get timeline for lead
  @Get(':id/timeline')
  getLeadTimeline(@Param('id') leadId: string) {
    return this.leadService.getLeadTimeline(leadId);
  }

  // Update lead status
  @Patch(':id/status')
  updateLeadStatus(
    @Param('id') leadId: string,
    @Body() updateStatusDto: UpdateLeadStatusDto,
  ) {
    return this.leadService.updateLeadStatus(leadId, updateStatusDto);
  }

  // Update lead status
  @Patch(':id/priority')
  updateLeadPriority(
    @Param('id') leadId: string,
    @Body() updateStatusDto: UpdateLeadPriorityDto,
  ) {
    return this.leadService.updateLeadPriority(leadId, updateStatusDto);
  }

  // Reassign lead
  @Patch(':id/assign')
  reassignLead(
    @Param('id') leadId: string,
    @Body() reassignDto: ReassignLeadDto,
  ) {
    return this.leadService.reassignLead(leadId, reassignDto);
  }

  @Get('me')
  getMyLeads(@ExtractUserId() userId: string, @Query() userType: GetMyLeadDto) {
    return this.leadService.getMyLeads(userId, userType);
  }

  @Get('payment-summary')
  async getLeadPaymentSummary(@Query() query: LeadPaymentSummaryDto) {
    return this.leadService.getLeadPaymentSummary(
      query.leadId,
      query.partnerId,
      query.leadType,
      query.leadStatus,
      query.startDate,
      query.endDate,
    );
  }

  // Get lead details by ID
  @Get(':id')
  getLeadById(@Param('id') id: string) {
    return this.leadService.getLeadById(id);
  }

  // Get all leads with filters
  @Get()
  getLeads(@Query() filters: LeadFilterDto) {
    return this.leadService.getLeads(filters);
  }

  @Get('analytics/tickets')
  getAnalytics(@Query() filters: AnalyticsDto) {
    return this.leadService.getAnalytics(filters);
  }
}
