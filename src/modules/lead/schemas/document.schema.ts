import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { DocumentStatus } from '../enums';

@Schema({ timestamps: true })
export class LeadDocument extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Lead' })
  leadId: Types.ObjectId;

  @Prop()
  documentType: string;

  @Prop()
  documentName: string;

  @Prop({ type: Types.ObjectId, ref: 'Attachment' })
  attachmentId: Types.ObjectId;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ type: String, enum: DocumentStatus, required: true })
  status: DocumentStatus;

  @Prop({ type: Types.ObjectId, ref: 'OrganizationUser' })
  verifiedBy: Types.ObjectId;

  @Prop()
  remarks: string;
}

export const LeadDocumentSchema = SchemaFactory.createForClass(LeadDocument);
