import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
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
import { LeadType } from './enums/index';
import { PaymentService } from '../payment/payment.service';
import { ServicePlanService } from '../service/services/service.service';
import { PriceType } from '../service/enums';
import { getSuccessResponse } from 'src/utils/response/success.response';
import { HttpResponseMessage } from 'src/common/enums/http-response-message';
import { UpdateLeadPriorityDto } from './dto/update-lead-priority.dto';

@Controller({
  version: '1',
  path: 'leads',
})
export class LeadController {
  constructor(
    private readonly leadService: LeadService,
    private readonly servicePlanService: ServicePlanService,
    private readonly paymentService: PaymentService,
  ) {}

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

    let discountAmount = 0;
    let finalAmount = plan.data.price;
    let couponId = null;

    if (createLeadDto.couponCode) {
      const discount = await this.servicePlanService.getDiscountedPlanPrice(
        createLeadDto.planId,
        createLeadDto.couponCode,
      );
      discountAmount = discount.discountAmount;
      finalAmount = discount.finalPrice;
      couponId = discount.coupon._id;
    }

    if (
      plan.data.priceType == PriceType.LUMPSUM ||
      plan.data.priceType == PriceType.NON_FIXED
    ) {
      return this.leadService.createLead(createLeadDto, userId);
    } else {
      // Create payment order with plan amount
      const createOrderDto = {
        amount: finalAmount,
        planId: createLeadDto.planId,
        userId: userId,
        currency: 'INR',
        couponId: couponId,
        discountAmount,
      };
      const order = await this.paymentService.createOrder(createOrderDto);

      return getSuccessResponse(
        {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          discountAmount: order.discountAmount,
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
  getLeadAnalytics(@Query('leadType') leadType: LeadType) {
    return this.leadService.getLeadAnalytics(leadType);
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

  // @Get('analytics/dashboard')
  // getDashboardAnalytics(@Query() filters:AnalyticsFilterDto) {
  //   return  this.leadService.getDashboardAnalytics(filters)
  // }
}
