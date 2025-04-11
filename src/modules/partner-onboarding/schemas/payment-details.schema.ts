import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Attachment } from '../../attachment/schemas/attachment.schema';

@Schema({ _id: false })
export class PaymentDetails {
  @Prop({ required: true, trim: true })
  accountNumber: string;

  @Prop({ required: true, trim: true })
  bankName: string;

  @Prop({ required: true, trim: true })
  ifscCode: string;

  @Prop({ required: true, trim: true })
  accountHolderName: string;

  @Prop({ required: true, enum: ['savings', 'current'] })
  accountType: string;

  @Prop({ trim: true })
  upiId: string;

  @Prop({ type: Types.ObjectId, ref: Attachment.name })
  cancelChequeAttachmentId: string;
}

export const PaymentDetailsSchema =
  SchemaFactory.createForClass(PaymentDetails);
