import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Service } from '../../service/schemas/service.schema';
import { CouponType } from '../enums';

@Schema({ timestamps: true })
export class Coupon extends Document {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  expiryDate: Date;

  @Prop({ type: String, enum: CouponType, required: true })
  type: CouponType;

  @Prop({ required: true })
  value: number;

  @Prop({ type: Types.ObjectId, ref: Service.name, required: true })
  service: Types.ObjectId;

  @Prop({ type: Map, of: Number, default: {} }) // Track usage per user
  usage: Map<string, number>; // Key: userId, Value: usage count
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);
