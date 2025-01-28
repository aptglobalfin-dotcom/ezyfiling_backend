import { Body, Controller, Post, Req, Get, Query,Res } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Response } from 'express';
import { Public } from '../../common/decorators/public.decorator';

import { HttpResponseMessage } from '../../common/enums/http-response-message';
import { getSuccessResponse } from '../../utils/response/success.response';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Payment } from './schemas/payment.schema';
import { PaymentCallbackQueryDto } from './dto/payment-callback.dto';

@Controller({
  version: '1',
  path: 'payments',
})
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create')
  async createPayment(@Body() createPaymentDto: CreatePaymentDto, @Req() req) {
    const result = await this.paymentService.createPayment(
      req.user.id,
      createPaymentDto,
    );
    return getSuccessResponse(result, HttpResponseMessage.CREATED);
  }

  @Public()
  @Get('callback')
  async handleCallback(@Query() query: PaymentCallbackQueryDto,
  @Res() res:Response) {
    const result = await this.paymentService.handlePaymentCallback(query);
    return res.redirect(result.redirectUrl);
  }
}
