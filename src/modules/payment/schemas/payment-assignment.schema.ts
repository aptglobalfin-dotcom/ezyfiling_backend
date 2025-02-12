import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class PaymentAssignment extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Payment', required: true })
  paymentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser', required: false })
  assigneeId?: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop()
  pricePerHour?: number;

  @Prop()
  pricePerCase?: number;

  @Prop()
  comment?: string;

  @Prop({ default: false })
  isPaymentDone: boolean;
}

export const PaymentAssignmentSchema =
  SchemaFactory.createForClass(PaymentAssignment);
