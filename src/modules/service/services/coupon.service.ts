import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Coupon } from '../schemas/coupon.schema';
import { Service } from '../schemas/service.schema';
import { CreateCouponDto } from '../dto/create-coupon.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectModel(Coupon.name) private readonly couponModel: Model<Coupon>,
    @InjectModel(Service.name) private readonly serviceModel: Model<Service>,
  ) {}

  async create(createCouponDto: CreateCouponDto): Promise<Coupon> {
    try {
      const coupon = new this.couponModel({
        ...createCouponDto,
        service: new Types.ObjectId(createCouponDto.serviceId),
      });

      const savedCoupon = await coupon.save();

      // Add coupon to service's coupons array
      await this.serviceModel.findByIdAndUpdate(
        createCouponDto.serviceId,
        { $push: { coupons: savedCoupon._id } },
        { new: true },
      );

      return savedCoupon;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Coupon code already exists');
      }
      throw error;
    }
  }

  async getCouponsByService(serviceId: string): Promise<Coupon[]> {
    return this.couponModel
      .find({ service: new Types.ObjectId(serviceId) })
      .exec();
  }

  async getCouponByCode(code: string): Promise<Coupon> {
    return this.couponModel.findOne({ code }).exec();
  }

  async validateCoupon(code: string): Promise<boolean> {
    const coupon = await this.getCouponByCode(code);
    if (!coupon) return false;

    const now = new Date();
    return coupon.expiryDate > now;
  }

  async getCoupons(): Promise<any> {
    return await this.couponModel.find().exec();
  }
}
