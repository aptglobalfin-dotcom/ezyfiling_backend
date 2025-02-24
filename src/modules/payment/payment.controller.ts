import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  Query,
  Patch,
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
import { query } from 'express';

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
    @Query() query: any,
    @Body() webhookData: any,
  ) {
    console.log('query :>> ', query);
    return this.paymentService.handleWebhook(signature, webhookData);
  }

  @Get('history')
  getPaymentHistory(
    @ExtractUserId() userId: string,
    @Query('status') status?: string,
    @Query('sort') sort?: 'latest' | 'oldest',
    @Query('serviceId') serviceId?: string,
  ) {
    return this.paymentService.getPaymentHistory(userId, {
      status,
      sort,
      serviceId,
    });
  }

  @Post('verify')
  verifyPayment(
    @ExtractUserId() userId: string,
    @Body() verifyPaymentDto: VerifyPaymentDto,
  ) {
    return this.paymentService.verifyPayment(userId, verifyPaymentDto);
  }

  @Post('generate')
  async generatePayment(@Body() generatePaymentDto: GeneratePaymentDto) {
    const response =
      await this.paymentService.generatePayment(generatePaymentDto);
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
}
