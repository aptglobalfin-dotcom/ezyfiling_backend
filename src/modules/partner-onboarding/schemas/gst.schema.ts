import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Attachment } from '../../attachment/schemas/attachment.schema';

export type GSTDocument = HydratedDocument<GST>;

@Schema()
export class GST {
  @Prop({ required: true })
  gstNo: string;

  @Prop([{ type: Types.ObjectId, ref: Attachment.name }])
  gstAttachmentId?: Types.ObjectId[];
}

export const GSTSchema = SchemaFactory.createForClass(GST);
