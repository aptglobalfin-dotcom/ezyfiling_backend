import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { CouponService } from '../services/coupon.service';
import { CreateCouponDto } from '../dto/create-coupon.dto';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';

@Controller({
  version: '1',
  path: 'coupons',
})
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post()
  async create(@Body() createCouponDto: CreateCouponDto) {
    const coupon = await this.couponService.create(createCouponDto);
    return getSuccessResponse(coupon, HttpResponseMessage.CREATED);
  }

  @Get('service/:serviceId')
  async getByService(@Param('serviceId') serviceId: string) {
    const coupons = await this.couponService.getCouponsByService(serviceId);
    return getSuccessResponse(coupons, HttpResponseMessage.OK);
  }

  @Get()
  async getCoupons() {
    const coupons = await this.couponService.getCoupons();
    return getSuccessResponse(coupons, HttpResponseMessage.OK);
  }
}
