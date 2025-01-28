import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import mongoose from 'mongoose';
import { PaymentStatus } from '../enums';

@Schema({ timestamps: true })
export class Payment extends Document {
  @Prop({ required: true, type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  userId: string;

  @Prop({
    required: true,
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan',
  })
  planId: string;

  @Prop({ required: true })
  orderId: string;

  @Prop()
  paymentLinkId: string;

  @Prop()
  paymentUrl: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'INR' })
  currency: string;

  @Prop({
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Prop()
  paymentId: string;

  @Prop()
  failureReason: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;

  @Prop()
  retryCount: number;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
