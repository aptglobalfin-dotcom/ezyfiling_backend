import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Coupon } from '../schemas/coupon.schema';
import { Service } from '../schemas/service.schema';
import { CreateCouponDto } from '../dto/create-coupon.dto';
import { Plan } from '../schemas/plan.schema';
import { CouponType } from '../enums';

@Injectable()
export class CouponService {
  constructor(
    @InjectModel(Coupon.name) private readonly couponModel: Model<Coupon>,
    @InjectModel(Service.name) private readonly serviceModel: Model<Service>,
    @InjectModel(Plan.name) private readonly planModel: Model<Plan>,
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

  async validateAndCalculateDiscount(
    planId: string,
    couponCode: string,
    userId: string,
  ) {
    const coupon = await this.getCouponByCode(couponCode);
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    const now = new Date();
    if (coupon.expiryDate < now) {
      throw new BadRequestException('Coupon has expired');
    }

    // Check if the user has already used this coupon
    const userUsage = coupon.usage.get(userId) || 0;
    if (userUsage >= 1) {
      throw new BadRequestException('Coupon can only be used once per user');
    }

    // Check if coupon is valid for the plan's service
    const plan = await this.planModel.findById(planId).populate('service');
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    if (!coupon.service.equals(plan.service._id)) {
      throw new BadRequestException('Coupon is not valid for this service');
    }

    // Calculate discount based on coupon type
    let discountAmount = 0;
    if (coupon.type === CouponType.PERCENTAGE) {
      discountAmount = (plan.price * coupon.value) / 100;
    } else if (coupon.type === CouponType.FLAT) {
      // we are checking at controller level
      // if (coupon.value > plan.price) {
      //   throw new BadRequestException('Coupon value cannot exceed plan price');
      // }
      discountAmount = coupon.value;
    }

    return {
      originalPrice: plan.price,
      discountAmount,
      finalPrice: plan.price - discountAmount,
      coupon,
    };
  }

  async markCouponAsUsed(couponId: Types.ObjectId, userId: string) {
    const coupon = await this.couponModel.findById(couponId);
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    // Increment usage count for the user
    const userUsage = coupon.usage.get(userId) || 0;
    // commented to prevent failure on payment and lead creation for avoiding race condition
    // if (userUsage >= 1) {
    //   throw new BadRequestException('Coupon can only be used once per user');
    // }

    coupon.usage.set(userId, userUsage + 1);
    await coupon.save();
  }
}
