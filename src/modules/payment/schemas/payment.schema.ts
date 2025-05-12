import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PaymentStatus } from '../enums';

@Schema({ timestamps: true })
export class Payment extends Document {
  @Prop({ required: true })
  orderId: string;

  @Prop()
  paymentId: string;

  @Prop()
  invoiceUrl: string;

  @Prop()
  paymentMethod: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  amountShare: number;

  @Prop({ default: 'INR' })
  currency: string;

  @Prop({ enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Plan', required: true })
  planId: Types.ObjectId;

  @Prop({ type: Object })
  metadata: Record<string, any>;

  @Prop({ type: Types.ObjectId, ref: 'Coupon' })
  coupon?: Types.ObjectId;

  @Prop()
  discountAmount?: number;

  @Prop({ type: Types.ObjectId, ref: 'PaymentAssignment' })
  assignment?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Lead' })
  lead?: Types.ObjectId;

  @Prop({ type: String })
  sacCode?: string;

  @Prop({ type: String })
  invoiceNo?: string;

  @Prop({ type: String })
  invoiceDate?: string;

  @Prop({
    type: [
      {
        name: { type: String, required: true },
        percentage: { type: Number, required: true },
        amount: { type: Number, required: true },
        isApplied: { type: Boolean, default: true },
        metadata: { type: Object },
      },
    ],
  })
  taxBreakdown: {
    name: string;
    percentage: number;
    amount: number;
    isApplied: boolean;
    metadata?: Record<string, any>;
  }[];

  @Prop({ type: Number, default: 0 })
  totalTaxAmount: number;

  @Prop({ type: Number, default: 0 })
  IGST?: number;

  @Prop({ type: Number, default: 0 })
  CGST?: number;

  @Prop({ type: Number, default: 0 })
  SGST?: number;

  @Prop({
    type: {
      taxNumber: { type: String },
      companyName: { type: String },
      companyAddress: { type: String },
      additionalDetails: { type: Object },
    },
  })
  taxDetails?: {
    taxNumber: string;
    companyName: string;
    companyAddress?: string;
    additionalDetails?: Record<string, any>;
  };

  @Prop({ type: Number })
  finalPrice: number;

  @Prop({ type: Object })
  planMetadata?: Record<string, any>;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
