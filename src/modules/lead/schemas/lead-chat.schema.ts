import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { UserType } from '../enums';

@Schema({ timestamps: true })
export class LeadChat extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Lead' })
  leadId: Types.ObjectId;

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

  @Prop({ required: true })
  message: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Attachment' }] })
  attachments: Types.ObjectId[];
}

export const LeadChatSchema = SchemaFactory.createForClass(LeadChat);
