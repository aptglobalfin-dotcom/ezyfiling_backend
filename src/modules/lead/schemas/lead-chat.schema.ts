import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { LeadType, UserType } from '../enums';

@Schema({ timestamps: true })
export class LeadChat extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Lead' })
  leadId: Types.ObjectId;

  @Prop({
    type: String,
    enum: LeadType,
    required: true,
  })
  leadType: LeadType;

  @Prop({
    type: Types.ObjectId,
    refPath: 'senderType',
  })
  senderId: Types.ObjectId;

  @Prop({
    type: String,
    enum: UserType,
    required: true,
  })
  senderType: UserType;

  @Prop()
  message?: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Attachment' }] })
  attachments?: Types.ObjectId[];

  @Prop({ default: false })
  isSeen: boolean;
}

export const LeadChatSchema = SchemaFactory.createForClass(LeadChat);
