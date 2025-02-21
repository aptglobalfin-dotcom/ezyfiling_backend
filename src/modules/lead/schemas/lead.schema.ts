import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { LeadType, NewLeadStatus, WipLeadStatus } from '../enums';

@Schema({ timestamps: true })
export class Lead extends Document {
  @Prop({
    type: String,
    enum: LeadType,
    required: true,
  })
  type: LeadType; // WIP_LEAD, NEW_LEAD

  //payment_id
  @Prop({ type: Types.ObjectId, ref: 'Payment' })
  payment?: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Plan' })
  plan: Types.ObjectId;

  @Prop({ required: true, unique: true })
  leadNo: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({
    required: true,
    type: String,
    enum: [...Object.values(NewLeadStatus), ...Object.values(WipLeadStatus)],
  })
  status: NewLeadStatus | WipLeadStatus;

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

  @Prop({ type: String, default: null })
  endDate: string;

  @Prop({ type: Types.ObjectId, ref: 'Coupon' })
  coupon?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  priority: boolean;

  @Prop({ type: Boolean, default: false })
  converted: boolean;


  @Prop({ type: String, default: null })
  convertedAt: string;

  @Prop({ type: Number, default: null })
  convertedTat: number; // TAT for New Leads (time from startDate to convertedAt)

  @Prop({ type: Number, default: null })
  closeTat: number; // TAT for WIP Leads (time from startDate to endDate)

  @Prop({
    type: [
      {
        key: String,
        value: String,
      },
    ],
  })
  questionAnswers: { key: string; value: string }[];

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}
export const LeadSchema = SchemaFactory.createForClass(Lead);
