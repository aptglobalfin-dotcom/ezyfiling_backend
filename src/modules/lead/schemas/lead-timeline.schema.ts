import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { LeadTimelineAction, LeadType, UserType } from '../enums';

@Schema({ timestamps: true })
export class LeadTimeline extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Lead', required: true })
  lead: Types.ObjectId;

  @Prop({
    type: String,
    enum: LeadType,
    required: true,
  })
  leadType: LeadType;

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
    enum: UserType,
    required: true,
  })
  performedByType: UserType;

  @Prop({ type: Boolean })
  userVisible?: boolean;

  @Prop({ type: Object })
  metadata: Record<string, any>;
}

export const LeadTimelineSchema = SchemaFactory.createForClass(LeadTimeline);
