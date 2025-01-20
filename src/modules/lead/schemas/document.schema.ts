import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { DocumentStatus, LeadType } from '../enums';

@Schema({ timestamps: true })
export class LeadDocument extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Lead' })
  leadId: Types.ObjectId;

  @Prop({
    type: String,
    enum: LeadType,
    required: true,
  })
  tag: LeadType;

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
