import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { LeadTimelineAction } from '../enums';

@Schema({ timestamps: true })
export class LeadTimeline extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Lead', required: true })
  lead: Types.ObjectId;

  @Prop({
    type: String,
    enum: LeadTimelineAction,
    required: true,
  })
  action: LeadTimelineAction;

  @Prop({
    type: Types.ObjectId,
    refPath: 'performedByType',
  })
  performedBy: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['User', 'OrganizationUser'],
    required: true,
  })
  performedByType: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;
}

export const LeadTimelineSchema = SchemaFactory.createForClass(LeadTimeline);
