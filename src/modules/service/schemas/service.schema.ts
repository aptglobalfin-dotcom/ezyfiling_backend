import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ServiceType } from '../enums';

@Schema({ timestamps: true })
export class Service extends Document {
  @Prop({ type: String, enum: ServiceType, required: true })
  name: ServiceType;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Country', required: true }] })
  countries: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'PlanGroup' }] })
  planGroups: Types.ObjectId[];

  @Prop({ type: Boolean, default: false })
  directPlan: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Plan' }] })
  plans: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Coupon' }] })
  coupons: Types.ObjectId[];
}

export const ServiceSchema = SchemaFactory.createForClass(Service);
