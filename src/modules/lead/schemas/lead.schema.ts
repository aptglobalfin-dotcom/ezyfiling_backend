import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { LeadStatus, LeadType } from '../enums';

@Schema({ timestamps: true })
export class Lead extends Document {
  @Prop({
    type: String,
    enum: LeadType,
    required: true,
  })
  type: LeadType;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Plan' })
  plan: Types.ObjectId;

  // @Prop({ required: true, type: Types.ObjectId, ref: 'Service' })
  // serviceId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  leadNo: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  //   @Prop({ required: true, type: Types.ObjectId, ref: 'Payment' })
  //   paymentId: Types.ObjectId;

  @Prop({ required: true, enum: LeadStatus, default: LeadStatus.NEW })
  status: LeadStatus;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser' })
  assignedTo: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'LeadDocument' }] })
  documents: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'LeadChat' }] })
  messages: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'LeadTimeline' }] })
  timeline: Types.ObjectId[];

  @Prop({ type: String })
  startDate: string;

  @Prop({ type: String })
  endDate: string;
}

export const LeadSchema = SchemaFactory.createForClass(Lead);
