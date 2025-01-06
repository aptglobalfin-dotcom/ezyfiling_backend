import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Attachment } from '../../attachment/schemas/attachment.schema';

export type LegalDocument = HydratedDocument<Legal>;

@Schema()
export class Legal {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  type: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop([{ type: Types.ObjectId, ref: Attachment.name }])
  attachments: Types.ObjectId[];
}

export const LegalSchema = SchemaFactory.createForClass(Legal);
//todo
// name type attachmentids description
