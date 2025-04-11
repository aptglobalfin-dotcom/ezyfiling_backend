import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Attachment extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Ticket', default: null })
  ticketId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'ChatMessage', default: null })
  chatMessageId: Types.ObjectId;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileUrl: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  bucketPath: string;
}

export const AttachmentSchema = SchemaFactory.createForClass(Attachment);
