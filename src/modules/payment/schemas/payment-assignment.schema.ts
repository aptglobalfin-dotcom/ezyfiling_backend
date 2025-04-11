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
  hourlyRate?: number;

  @Prop()
  percentageShare?: number;

  @Prop()
  comment?: string;

  @Prop({ default: false })
  isPaymentDone: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Lead' })
  lead: Types.ObjectId;
}

export const PaymentAssignmentSchema =
  SchemaFactory.createForClass(PaymentAssignment);
