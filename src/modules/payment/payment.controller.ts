import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  Query,
  Patch,
  Param,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { ExtractUserId } from '../../common/decorators/extract-userid';
import { Public } from '../../common/decorators/public.decorator';
import { GeneratePaymentDto } from './dto/generate-payment.dto';
import { getSuccessResponse } from 'src/utils/response/success.response';
import { HttpResponseMessage } from 'src/common/enums/http-response-message';
import { RevenueAnalyticsDto } from './dto/revenue-analytics.dto';
import { GetPaymentHistoryDto } from './dto/get-payment-history.dto';
import { UpdateTaxDetailsDto } from './dto/update-tax-details.dto';
import { GetGSTPaymentsDto } from './dto/get-gst-payments.dto';
import { GetClientInformationDto } from './dto/get-client-information.dto';
import { UpdateTaxDetailDto } from './dto/update-tax-detail.dto';

@Controller({
  path: 'payments',
  version: '1',
})
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Public()
  @Post('create-order')
  createOrder(@Body() createOrderDto: CreateOrderDto) {
    return this.paymentService.createOrder(createOrderDto);
  }
  @Public()
  @Post('webhook')
  handleWebhook(
    @Headers('x-razorpay-signature') signature: string,
    @Body() webhookData: any,
  ) {
    return this.paymentService.handleWebhook(signature, webhookData);
  }

  @Get('history')
  getPaymentHistory(
    @ExtractUserId() userId: string,
    @Query() filters: GetPaymentHistoryDto,
  ) {
    return this.paymentService.getPaymentHistory(userId, filters);
  }

  @Post('verify')
  verifyPayment(
    @ExtractUserId() userId: string,
    @Body() verifyPaymentDto: VerifyPaymentDto,
  ) {
    return this.paymentService.verifyPayment(userId, verifyPaymentDto);
  }

  @Post('generate')
  async generatePayment(
    @ExtractUserId() userId,
    @Body() generatePaymentDto: GeneratePaymentDto,
  ) {
    
    const response = await this.paymentService.generatePayment(
      userId,
      generatePaymentDto,
    );
   

    return getSuccessResponse(response, HttpResponseMessage.OK);
  }

  @Patch('update/status')
  async updatePaymentStatus(@Body() verifyPaymentDto: VerifyPaymentDto) {
    const response =
      await this.paymentService.updatePaymentStatus(verifyPaymentDto);
    return getSuccessResponse(response, HttpResponseMessage.OK);
  }

  @Get('analytics/revenue')
  getRevenueAnalytics(@Query() filters: RevenueAnalyticsDto) {
    return this.paymentService.getRevenueAnalytics(filters);
  }

  //get invoice by Payment Id
  @Public()
  @Get(':paymentId/generate-invoice')
  async regenerateInvoice(@Param('paymentId') paymentId: string) {
    return this.paymentService.regenerateInvoice(paymentId);
  }

  @Post('update-tax-details')
  async updateTaxDetails(@Body() updateTaxDetailsDto: UpdateTaxDetailsDto) {
    const response =
      await this.paymentService.updateTaxDetails(updateTaxDetailsDto);
    return getSuccessResponse(response, HttpResponseMessage.OK);
  }

  @Get('gst-payments')
  async getGSTPayments(@Query() query: GetGSTPaymentsDto) {
    return await getSuccessResponse(
      await this.paymentService.getGSTPayments(query),
      HttpResponseMessage.OK,
    );
  }
  @Get('client-information')
  async getClientInformation(@Query() getClientInformation:GetClientInformationDto) {
    return await getSuccessResponse(
      await this.paymentService.getClientInformation(getClientInformation),
      HttpResponseMessage.OK,
    );
  }

  @Patch('update-tax-detail')
  async updateTaxDetail(
    @Body() updateTaxDetailDto: UpdateTaxDetailDto,
  ) {
    const response =
      await this.paymentService.updateTaxDetail(updateTaxDetailDto);
    return getSuccessResponse(response, HttpResponseMessage.OK);
  }
}
