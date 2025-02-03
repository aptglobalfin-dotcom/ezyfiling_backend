import { Controller, Post, Get, Body, Headers } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { ExtractUserId } from '../../common/decorators/extract-userid';
import { Public } from '../../common/decorators/public.decorator';
@Controller({
  path: 'payments',
  version: '1',
})
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}
  @Post('create-order')
  createOrder(@Body() createOrderDto: CreateOrderDto) {
    return this.paymentService.createOrder(createOrderDto);
  }

  @Post('webhook')
  handleWebhook(
    @Headers('x-razorpay-signature') signature: string,
    @Body() webhookData: any,
  ) {
    return this.paymentService.handleWebhook(signature, webhookData);
  }

  @Get('history')
  getPaymentHistory(@ExtractUserId() userId: string) {
    return this.paymentService.getPaymentHistory(userId);
  }

  @Post('verify')
  verifyPayment(@ExtractUserId() userId: string,@Body() verifyPaymentDto: VerifyPaymentDto) {
    return this.paymentService.verifyPayment(userId,verifyPaymentDto);
  }
}
