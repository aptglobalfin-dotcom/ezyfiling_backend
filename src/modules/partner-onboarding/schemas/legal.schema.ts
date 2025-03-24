import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Attachment } from '../../attachment/schemas/attachment.schema';

export type LegalDocument = HydratedDocument<Legal>;

@Schema()
export class Legal {

  @Prop([{ type: Types.ObjectId, ref: Attachment.name }])
  undertakingAttachmentId:  Types.ObjectId[];

  @Prop([{ type: Types.ObjectId, ref: Attachment.name }])
  companyOrPersonalProfileAttachmentId:  Types.ObjectId[];
}


export const LegalSchema = SchemaFactory.createForClass(Legal);
