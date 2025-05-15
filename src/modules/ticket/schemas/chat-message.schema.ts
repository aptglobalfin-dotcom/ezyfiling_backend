import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { UserType } from '../../../modules/lead/enums';

@Schema({ timestamps: true })
export class ChatMessage extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Ticket' })
  ticketId: Types.ObjectId;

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

  @Prop({ default: false })
  isSeen: boolean;
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);
